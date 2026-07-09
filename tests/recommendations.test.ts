import { describe, expect, it } from "vitest";

import { applyRecommendationToDraft } from "@/lib/recommendations/apply-recommendation";
import { getRecommendations } from "@/lib/recommendations/get-recommendations";
import { calculatePriceBreakdown } from "@/lib/pricing";
import { MenuCatalog, OrderDraft } from "@/lib/types";

const catalog: MenuCatalog = {
  bases: [
    { id: "B1", category: "base", name: "Thin Crust", price_inr: 149, is_active: true },
    { id: "B2", category: "base", name: "Thick Crust", price_inr: 179, is_active: true },
    { id: "B3", category: "base", name: "Cheese Burst", price_inr: 229, is_active: true }
  ],
  pizzas: [
    { id: "P1", category: "pizza", name: "Margherita", price_inr: 299, is_active: true },
    { id: "P5", category: "pizza", name: "Farm House", price_inr: 319, is_active: true },
    { id: "P8", category: "pizza", name: "Paneer Tikka", price_inr: 349, is_active: true }
  ],
  toppings: [
    { id: "T1", category: "topping", name: "Black Olives", price_inr: 49, is_active: true },
    { id: "T2", category: "topping", name: "Extra Cheese", price_inr: 69, is_active: true },
    { id: "T10", category: "topping", name: "Peri-Peri Drizzle", price_inr: 59, is_active: true }
  ]
};

const draft: OrderDraft = {
  customer: { fullName: "Rohan Mehta", phone: "9876543210" },
  quantity: 2,
  baseId: "B1",
  pizzaId: "P1",
  toppingIds: ["T2"],
  paymentMode: "upi"
};

describe("generic recommendations", () => {
  it("resolves curated combinations against menu data", () => {
    const recommendations = getRecommendations(catalog);

    expect(recommendations).toHaveLength(3);
    expect(recommendations[0]).toMatchObject({
      title: "Spicy Paneer Favourite",
      base: { name: "Cheese Burst" },
      pizza: { name: "Paneer Tikka" },
      topping: { name: "Peri-Peri Drizzle" }
    });
  });

  it("uses current menu prices instead of hardcoded prices", () => {
    const updatedCatalog: MenuCatalog = {
      ...catalog,
      toppings: catalog.toppings.map((item) => (item.id === "T10" ? { ...item, price_inr: 99 } : item))
    };

    const [recommendation] = getRecommendations(updatedCatalog);

    expect(recommendation.unitPrice).toBe(677);
  });

  it("omits recommendations with inactive menu items", () => {
    const updatedCatalog: MenuCatalog = {
      ...catalog,
      bases: catalog.bases.map((item) => (item.id === "B3" ? { ...item, is_active: false } : item))
    };

    expect(getRecommendations(updatedCatalog).map((item) => item.id)).not.toContain("spicy-paneer-favourite");
  });

  it("omits recommendations with missing menu items", () => {
    const updatedCatalog: MenuCatalog = {
      ...catalog,
      toppings: catalog.toppings.filter((item) => item.id !== "T1")
    };

    expect(getRecommendations(updatedCatalog).map((item) => item.id)).not.toContain("loaded-veggie");
  });

  it("returns an empty list when no curated recommendation can resolve", () => {
    expect(getRecommendations({ bases: [], pizzas: [], toppings: [] })).toEqual([]);
  });

  it("maps selected recommendation IDs into the existing order draft", () => {
    const [recommendation] = getRecommendations(catalog);
    const updatedDraft = applyRecommendationToDraft(draft, recommendation);

    expect(updatedDraft.baseId).toBe("B3");
    expect(updatedDraft.pizzaId).toBe("P8");
    expect(updatedDraft.toppingIds).toEqual(["T10"]);
  });

  it("uses the existing pricing engine after recommendation selection", () => {
    const [recommendation] = getRecommendations(catalog);
    const updatedDraft = applyRecommendationToDraft({ ...draft, quantity: 5 }, recommendation);
    const breakdown = calculatePriceBreakdown(updatedDraft, catalog);

    expect(breakdown.subtotal).toBe(3185);
    expect(breakdown.discount).toBe(318.5);
    expect(breakdown.gst).toBe(515.97);
    expect(breakdown.total).toBe(3382.47);
  });
});
