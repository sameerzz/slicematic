export type MenuCategory = "base" | "pizza" | "topping";
export type PaymentMode = "cash" | "card" | "upi";

export type MenuItem = {
  id: string;
  category: MenuCategory;
  name: string;
  price_inr: number;
  is_active?: boolean;
};

export type MenuCatalog = {
  bases: MenuItem[];
  pizzas: MenuItem[];
  toppings: MenuItem[];
};

export type CustomerDetails = {
  fullName: string;
  phone: string;
};

export type OrderDraft = {
  customer: CustomerDetails;
  quantity: number;
  baseId: string;
  pizzaId: string;
  toppingIds: string[];
  paymentMode: PaymentMode;
};

export type ComboSelection = {
  baseId: string;
  pizzaId: string;
  toppingId: string;
};

export type BillLine = {
  label: string;
  unitPrice: number;
  quantity: number;
  total: number;
};

export type PriceBreakdown = {
  lines: BillLine[];
  subtotal: number;
  discount: number;
  taxableSubtotal: number;
  gst: number;
  total: number;
};
