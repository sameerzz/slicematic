"use client";

import { useMemo, useState } from "react";

import { Panel } from "@/components/ui/panel";
import { MenuCatalog, OrderDraft, PaymentMode } from "@/lib/types";
import { calculatePriceBreakdown } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { isValidIndianPhone } from "@/lib/validation";
import { getRecommendations } from "@/lib/recommendations/get-recommendations";
import { ResolvedRecommendation } from "@/lib/recommendations/types";
import { applyRecommendationToDraft } from "@/lib/recommendations/apply-recommendation";

const PAYMENT_OPTIONS: Array<{ value: PaymentMode; label: string; helper: string }> = [
  { value: "cash", label: "Cash", helper: "Pay when your order arrives." },
  { value: "card", label: "Card", helper: "Pay by card at delivery." },
  { value: "upi", label: "UPI", helper: "Pay by UPI during handoff." }
];

const STEPS = ["Customer", "Quantity", "Menu", "Payment", "Confirm"];

export function OrderFlow({ catalog }: { catalog: MenuCatalog }) {
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<string[]>([]);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);
  const [draft, setDraft] = useState<OrderDraft>({
    customer: { fullName: "", phone: "" },
    quantity: 1,
    baseId: catalog.bases[0]?.id ?? "",
    pizzaId: catalog.pizzas[0]?.id ?? "",
    toppingIds: [],
    paymentMode: "cash"
  });

  const breakdown = useMemo(() => calculatePriceBreakdown(draft, catalog), [catalog, draft]);
  const recommendations = useMemo(() => getRecommendations(catalog), [catalog]);
  const selectedPayment = PAYMENT_OPTIONS.find((option) => option.value === draft.paymentMode);

  function nextStep() {
    const validationErrors: string[] = [];

    if (step === 1) {
      const name = draft.customer.fullName.trim();
      if (!/^[A-Za-z ]{2,40}$/.test(name)) {
        validationErrors.push("Enter a valid customer name using alphabets and spaces only.");
      }
      if (!isValidIndianPhone(draft.customer.phone)) {
        validationErrors.push("Enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.");
      }
    }

    if (step === 2 && (!Number.isInteger(draft.quantity) || draft.quantity < 1 || draft.quantity > 10)) {
      validationErrors.push("Quantity must be a whole number between 1 and 10.");
    }

    if (step === 3 && (!draft.baseId || !draft.pizzaId)) {
      validationErrors.push("Select one base and one pizza.");
    }

    setErrors(validationErrors);
    if (validationErrors.length > 0) return;
    setStep((current) => Math.min(current + 1, 5));
  }

  async function submitOrder() {
    setErrors([]);
    setSubmittedOrderId(null);

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft)
    });

    const payload = await response.json();
    if (!response.ok) {
      setErrors([payload.error ?? "Unable to place the order."]);
      return;
    }

    setSubmittedOrderId(payload.orderId);
    setStep(6);
  }

  function chooseRecommendation(recommendation: ResolvedRecommendation) {
    setDraft((current) => applyRecommendationToDraft(current, recommendation));
    setErrors([]);
    setStep(4);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <Panel className="h-fit">
        <div className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-amberglow">Your order</p>
            <h2 className="mt-3 text-3xl font-semibold">Choose, review, confirm.</h2>
          </div>
          <ol className="space-y-3 text-sm text-mist">
            {STEPS.map((label, index) => (
              <li key={label} className="flex items-center gap-3">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                    step >= index + 1 ? "border-ember bg-ember text-white" : "border-white/15 text-mist"
                  }`}
                >
                  {index + 1}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm leading-7 text-mist">
            Orders above 4 pizzas receive 10% off. GST is added after the discount.
          </div>
        </div>
      </Panel>

      <div className="space-y-6">
        {errors.length > 0 && (
          <Panel className="border-ember/30 bg-ember/10">
            <ul className="space-y-2 text-sm text-paper">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </Panel>
        )}

        {step === 1 && (
          <Panel className="space-y-5">
            <h3 className="text-2xl font-semibold">Customer details</h3>
            <label className="block space-y-2">
              <span className="text-sm text-mist">Full name</span>
              <input
                value={draft.customer.fullName}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    customer: { ...current.customer, fullName: event.target.value }
                  }))
                }
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-paper outline-none focus:border-amberglow"
                placeholder="Rohan Mehta"
              />
            </label>
            <label className="block space-y-2">
              <span className="text-sm text-mist">Phone number</span>
              <input
                value={draft.customer.phone}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    customer: { ...current.customer, phone: event.target.value.replace(/\D/g, "") }
                  }))
                }
                maxLength={10}
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-paper outline-none focus:border-amberglow"
                placeholder="9876543210"
              />
            </label>
            <button onClick={nextStep} className="rounded-full bg-ember px-6 py-3 text-sm font-medium text-white">
              Continue
            </button>
          </Panel>
        )}

        {step === 2 && (
          <Panel className="space-y-5">
            <h3 className="text-2xl font-semibold">Quantity</h3>
            <p className="text-sm leading-7 text-mist">
              Choose 1 to 10 pizzas. A 10% discount applies automatically at 5 or more pizzas.
            </p>
            <input
              type="number"
              min={1}
              max={10}
              step={1}
              value={draft.quantity}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  quantity: Number(event.target.value)
                }))
              }
              className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-paper outline-none focus:border-amberglow"
            />
            <button onClick={nextStep} className="rounded-full bg-ember px-6 py-3 text-sm font-medium text-white">
              Continue
            </button>
          </Panel>
        )}

        {step === 3 && (
          <Panel className="space-y-6">
            <h3 className="text-2xl font-semibold">Menu selection</h3>
            {recommendations.length > 0 && (
              <PopularPicks
                recommendations={recommendations}
                onChoose={chooseRecommendation}
              />
            )}
            <MenuSection
              title="Choose a base"
              items={catalog.bases}
              selectedId={draft.baseId}
              onSelect={(value) => setDraft((current) => ({ ...current, baseId: value }))}
            />
            <MenuSection
              title="Choose a pizza"
              items={catalog.pizzas}
              selectedId={draft.pizzaId}
              onSelect={(value) => setDraft((current) => ({ ...current, pizzaId: value }))}
            />
            <div className="space-y-3">
              <p className="text-sm font-medium text-paper">Add toppings</p>
              <div className="grid gap-3">
                {catalog.toppings.map((item) => {
                  const checked = draft.toppingIds.includes(item.id);
                  return (
                    <label key={item.id} className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <span>
                        <span className="block font-medium">{item.name}</span>
                        <span className="text-sm text-mist">{formatCurrency(item.price_inr)}</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setDraft((current) => ({
                            ...current,
                            toppingIds: checked
                              ? current.toppingIds.filter((id) => id !== item.id)
                              : [...current.toppingIds, item.id]
                          }))
                        }
                      />
                    </label>
                  );
                })}
              </div>
            </div>
            <button onClick={nextStep} className="rounded-full bg-ember px-6 py-3 text-sm font-medium text-white">
              Review bill
            </button>
          </Panel>
        )}

        {step === 4 && (
          <Panel className="space-y-6">
            <h3 className="text-2xl font-semibold">Bill review and payment</h3>
            <BillTable breakdown={breakdown} />
            <BillSummary breakdown={breakdown} />

            <div className="grid gap-3 md:grid-cols-3">
              {PAYMENT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setDraft((current) => ({ ...current, paymentMode: option.value }))}
                  className={`rounded-2xl border px-4 py-4 text-left ${
                    draft.paymentMode === option.value ? "border-ember bg-ember/15" : "border-white/10 bg-white/5"
                  }`}
                >
                  <span className="block font-medium text-paper">{option.label}</span>
                  <span className="text-sm text-mist">{option.helper}</span>
                </button>
              ))}
            </div>

            <button onClick={nextStep} className="rounded-full bg-ember px-6 py-3 text-sm font-medium text-white">
              Continue to confirmation
            </button>
          </Panel>
        )}

        {step === 5 && (
          <Panel className="space-y-6 border-amberglow/30">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-amberglow">Confirm payment</p>
              <h3 className="mt-2 text-2xl font-semibold">Place this order?</h3>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm leading-7 text-mist">
              <p>Customer: {draft.customer.fullName}</p>
              <p>Phone: {draft.customer.phone}</p>
              <p>Payment: {selectedPayment?.label}</p>
              <p className="mt-2 text-base font-semibold text-paper">Total payable: {formatCurrency(breakdown.total)}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setStep(4)} className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-paper">
                Back to payment
              </button>
              <button onClick={submitOrder} className="rounded-full bg-ember px-6 py-3 text-sm font-medium text-white">
                Confirm and place order
              </button>
            </div>
          </Panel>
        )}

        {step === 6 && (
          <Panel className="space-y-4 border-amberglow/30 bg-amberglow/10">
            <p className="text-xs uppercase tracking-[0.24em] text-amberglow">Order confirmed</p>
            <h3 className="text-3xl font-semibold text-paper">Kitchen accepted the order.</h3>
            <p className="text-sm leading-7 text-paper/90">
              Payment mode: {draft.paymentMode.toUpperCase()}. Order reference: {submittedOrderId}
            </p>
          </Panel>
        )}
      </div>
    </div>
  );
}

function PopularPicks({
  recommendations,
  onChoose
}: {
  recommendations: ResolvedRecommendation[];
  onChoose: (recommendation: ResolvedRecommendation) => void;
}) {
  return (
    <section className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-amberglow">Popular Picks</p>
        <p className="mt-2 text-sm leading-7 text-mist">Popular combinations our customers love.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        {recommendations.map((recommendation) => (
          <article
            key={recommendation.id}
            className="rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:-translate-y-0.5 hover:border-amberglow/40 hover:bg-white/5"
          >
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-lg font-semibold text-paper">{recommendation.title}</h4>
              {recommendation.tag ? (
                <span className="shrink-0 rounded-full bg-amberglow/15 px-3 py-1 text-xs text-amberglow">
                  {recommendation.tag}
                </span>
              ) : null}
            </div>
            <p className="mt-3 text-sm leading-6 text-mist">{recommendation.description}</p>
            <div className="mt-4 space-y-1 text-sm text-paper/90">
              <p>{recommendation.base.name}</p>
              <p>{recommendation.pizza.name}</p>
              <p>{recommendation.topping.name}</p>
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-paper">{formatCurrency(recommendation.unitPrice)}</span>
              <button
                type="button"
                onClick={() => onChoose(recommendation)}
                className="rounded-full bg-ember px-4 py-2 text-xs font-medium text-white transition hover:bg-[#d95c40]"
              >
                Choose this combo
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function MenuSection({
  title,
  items,
  selectedId,
  onSelect
}: {
  title: string;
  items: MenuCatalog["bases"];
  selectedId: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-paper">{title}</p>
      <div className="grid gap-3">
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`rounded-2xl border px-4 py-4 text-left ${
              selectedId === item.id ? "border-ember bg-ember/15" : "border-white/10 bg-white/5"
            }`}
          >
            <span className="block font-medium">{item.name}</span>
            <span className="text-sm text-mist">{formatCurrency(item.price_inr)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function BillTable({ breakdown }: { breakdown: ReturnType<typeof calculatePriceBreakdown> }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10">
      <table className="min-w-full text-sm">
        <thead className="bg-white/5 text-left text-mist">
          <tr>
            <th className="px-4 py-3">Item</th>
            <th className="px-4 py-3">Unit</th>
            <th className="px-4 py-3">Qty</th>
            <th className="px-4 py-3">Total</th>
          </tr>
        </thead>
        <tbody>
          {breakdown.lines.map((line) => (
            <tr key={line.label} className="border-t border-white/10">
              <td className="px-4 py-3">{line.label}</td>
              <td className="px-4 py-3">{formatCurrency(line.unitPrice)}</td>
              <td className="px-4 py-3">{line.quantity}</td>
              <td className="px-4 py-3">{formatCurrency(line.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BillSummary({ breakdown }: { breakdown: ReturnType<typeof calculatePriceBreakdown> }) {
  return (
    <div className="grid gap-2 text-sm text-mist">
      <SummaryRow label="Subtotal" value={breakdown.subtotal} />
      <SummaryRow label="Discount" value={-breakdown.discount} />
      <SummaryRow label="Post-discount subtotal" value={breakdown.taxableSubtotal} />
      <SummaryRow label="GST @ 18%" value={breakdown.gst} />
      <SummaryRow label="Final total" value={breakdown.total} strong />
    </div>
  );
}

function SummaryRow({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${strong ? "pt-2 text-base font-semibold text-paper" : ""}`}>
      <span>{label}</span>
      <span>{value < 0 ? `- ${formatCurrency(Math.abs(value))}` : formatCurrency(value)}</span>
    </div>
  );
}
