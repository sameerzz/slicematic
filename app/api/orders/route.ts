import { NextResponse } from "next/server";

import { getMenuCatalog } from "@/lib/menu";
import { calculatePriceBreakdown } from "@/lib/pricing";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { orderDraftSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = orderDraftSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid order payload." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required to persist orders server-side." },
      { status: 500 }
    );
  }

  const catalog = await getMenuCatalog();
  const breakdown = calculatePriceBreakdown(parsed.data, catalog);

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .upsert(
      {
        full_name: parsed.data.customer.fullName.trim(),
        phone: parsed.data.customer.phone.trim(),
        last_ordered_at: new Date().toISOString()
      },
      { onConflict: "phone" }
    )
    .select("id, full_name, phone")
    .single();

  if (customerError || !customer) {
    return NextResponse.json({ error: "Failed to create or update customer record." }, { status: 500 });
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: customer.id,
      customer_name_snapshot: customer.full_name,
      customer_phone_snapshot: customer.phone,
      quantity: parsed.data.quantity,
      payment_mode: parsed.data.paymentMode,
      subtotal_inr: breakdown.subtotal,
      discount_inr: breakdown.discount,
      taxable_subtotal_inr: breakdown.taxableSubtotal,
      gst_inr: breakdown.gst,
      total_inr: breakdown.total
    })
    .select("id")
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }

  const menuItemLookup = new Map(
    [...catalog.bases, ...catalog.pizzas, ...catalog.toppings].map((item) => [item.id, item])
  );

  const orderItems = [
    parsed.data.baseId,
    parsed.data.pizzaId,
    ...parsed.data.toppingIds
  ].map((id) => {
    const item = menuItemLookup.get(id);
    if (!item) {
      throw new Error("An active menu item could not be verified.");
    }
    return {
      order_id: order.id,
      menu_item_id: item.id,
      category: item.category,
      quantity: parsed.data.quantity,
      item_name_snapshot: item.name,
      unit_price_snapshot: item.price_inr,
      line_total_snapshot: item.price_inr * parsed.data.quantity
    };
  });

  const { error: itemError } = await supabase.from("order_items").insert(orderItems);
  if (itemError) {
    return NextResponse.json({ error: "Order saved, but line items failed to persist." }, { status: 500 });
  }

  return NextResponse.json({
    orderId: order.id,
    total: breakdown.total
  });
}
