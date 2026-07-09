import { describe, expect, it } from "vitest";

import { calculatePriceBreakdown } from "@/lib/pricing";
import { customerNameSchema, indianPhoneSchema, quantitySchema } from "@/lib/validation";
import { MenuCatalog } from "@/lib/types";

const catalog: MenuCatalog = {
  bases: [{ id: "B1", category: "base", name: "Thin Crust", price_inr: 149 }],
  pizzas: [{ id: "P1", category: "pizza", name: "Margherita", price_inr: 299 }],
  toppings: [{ id: "T1", category: "topping", name: "Extra Cheese", price_inr: 69 }]
};

describe("pricing rules", () => {
  it("applies no discount below the threshold", () => {
    const result = calculatePriceBreakdown(
      {
        customer: { fullName: "Rohan Mehta", phone: "9876543210" },
        quantity: 4,
        baseId: "B1",
        pizzaId: "P1",
        toppingIds: ["T1"],
        paymentMode: "cash"
      },
      catalog
    );

    expect(result.subtotal).toBe(2068);
    expect(result.discount).toBe(0);
    expect(result.gst).toBe(372.24);
    expect(result.total).toBe(2440.24);
  });

  it("applies a 10 percent discount when quantity is at least five", () => {
    const result = calculatePriceBreakdown(
      {
        customer: { fullName: "Rohan Mehta", phone: "9876543210" },
        quantity: 5,
        baseId: "B1",
        pizzaId: "P1",
        toppingIds: ["T1"],
        paymentMode: "upi"
      },
      catalog
    );

    expect(result.subtotal).toBe(2585);
    expect(result.discount).toBe(258.5);
    expect(result.taxableSubtotal).toBe(2326.5);
    expect(result.gst).toBe(418.77);
    expect(result.total).toBe(2745.27);
  });
});

describe("validation rules", () => {
  it("accepts valid customer details", () => {
    expect(customerNameSchema.safeParse("Ananya Kapoor").success).toBe(true);
    expect(indianPhoneSchema.safeParse("9876543210").success).toBe(true);
  });

  it("rejects invalid names, phones, and quantities", () => {
    expect(customerNameSchema.safeParse("A").success).toBe(false);
    expect(customerNameSchema.safeParse("R0han").success).toBe(false);
    expect(indianPhoneSchema.safeParse("1234567890").success).toBe(false);
    expect(indianPhoneSchema.safeParse("98765").success).toBe(false);
    expect(quantitySchema.safeParse(2.5).success).toBe(false);
    expect(quantitySchema.safeParse(11).success).toBe(false);
  });
});
