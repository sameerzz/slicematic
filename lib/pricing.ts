import { MenuCatalog, MenuItem, OrderDraft, PriceBreakdown } from "@/lib/types";
import { roundMoney } from "@/lib/utils";

const DISCOUNT_THRESHOLD = 5;
const DISCOUNT_RATE = 0.1;
const GST_RATE = 0.18;

function getMenuItem(items: MenuItem[], id: string, label: string) {
  const item = items.find((entry) => entry.id === id);
  if (!item) {
    throw new Error(`${label} is invalid or unavailable.`);
  }
  return item;
}

export function calculatePriceBreakdown(order: OrderDraft, catalog: MenuCatalog): PriceBreakdown {
  const base = getMenuItem(catalog.bases, order.baseId, "Base");
  const pizza = getMenuItem(catalog.pizzas, order.pizzaId, "Pizza");
  const toppings = order.toppingIds.map((id) => getMenuItem(catalog.toppings, id, "Topping"));

  const lines = [
    { label: base.name, unitPrice: base.price_inr, quantity: order.quantity, total: roundMoney(base.price_inr * order.quantity) },
    { label: pizza.name, unitPrice: pizza.price_inr, quantity: order.quantity, total: roundMoney(pizza.price_inr * order.quantity) },
    ...toppings.map((topping) => ({
      label: topping.name,
      unitPrice: topping.price_inr,
      quantity: order.quantity,
      total: roundMoney(topping.price_inr * order.quantity)
    }))
  ];

  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.total, 0));
  const discount = roundMoney(order.quantity >= DISCOUNT_THRESHOLD ? subtotal * DISCOUNT_RATE : 0);
  const taxableSubtotal = roundMoney(subtotal - discount);
  const gst = roundMoney(taxableSubtotal * GST_RATE);
  const total = roundMoney(taxableSubtotal + gst);

  return { lines, subtotal, discount, taxableSubtotal, gst, total };
}
