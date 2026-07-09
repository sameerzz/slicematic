import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminClient = getSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Server role key is missing." }, { status: 500 });
  }

  const { data: adminUser } = await adminClient
    .from("admin_users")
    .select("auth_user_id")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!adminUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const payment = url.searchParams.get("payment");

  let query = adminClient
    .from("orders")
    .select("id, customer_name_snapshot, customer_phone_snapshot, quantity, payment_mode, subtotal_inr, discount_inr, gst_inr, total_inr, created_at")
    .order("created_at", { ascending: false });

  if (from) query = query.gte("created_at", `${from}T00:00:00`);
  if (to) query = query.lte("created_at", `${to}T23:59:59`);
  if (payment) query = query.eq("payment_mode", payment);

  const { data } = await query;
  const orders = data ?? [];
  const lines = [
    [
      "order_id",
      "customer_name",
      "customer_phone",
      "quantity",
      "payment_mode",
      "subtotal_inr",
      "discount_inr",
      "gst_inr",
      "total_inr",
      "created_at"
    ].join(","),
    ...orders.map((order) =>
      [
        order.id,
        quote(order.customer_name_snapshot),
        quote(order.customer_phone_snapshot),
        order.quantity,
        order.payment_mode,
        order.subtotal_inr,
        order.discount_inr,
        order.gst_inr,
        order.total_inr,
        order.created_at
      ].join(",")
    )
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="slicematic-orders.csv"'
    }
  });
}

function quote(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}
