import { z } from "zod";

export const customerNameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(40, "Name must be at most 40 characters.")
  .regex(/^[A-Za-z ]+$/, "Name can contain only alphabets and spaces.");

export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Phone must be exactly 10 digits and start with 6, 7, 8, or 9.");

export const quantitySchema = z
  .number({ invalid_type_error: "Quantity must be a number." })
  .int("Quantity must be a whole number.")
  .min(1, "Quantity must be at least 1.")
  .max(10, "Maximum outlet capacity is 10 pizzas per order.");

export const paymentModeSchema = z.enum(["cash", "card", "upi"]);

export const orderDraftSchema = z.object({
  customer: z.object({
    fullName: customerNameSchema,
    phone: indianPhoneSchema
  }),
  quantity: quantitySchema,
  baseId: z.string().min(1, "Select a base."),
  pizzaId: z.string().min(1, "Select a pizza."),
  toppingIds: z.array(z.string()).default([]),
  paymentMode: paymentModeSchema
});

export function isValidIndianPhone(phone: string) {
  return indianPhoneSchema.safeParse(phone).success;
}
