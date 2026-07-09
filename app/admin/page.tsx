import { AdminDashboard } from "@/components/admin-dashboard";
import { requireAdminUser } from "@/lib/admin";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export default async function AdminPage({
  searchParams
}: {
  searchParams?: Promise<{ from?: string; to?: string; payment?: string }>;
}) {
  await requireAdminUser();
  const params = (await searchParams) ?? {};
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required for admin analytics.");
  }

  let query = supabase
    .from("orders")
    .select("id, customer_name_snapshot, customer_phone_snapshot, quantity, payment_mode, total_inr, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (params.from) query = query.gte("created_at", `${params.from}T00:00:00`);
  if (params.to) query = query.lte("created_at", `${params.to}T23:59:59`);
  if (params.payment) query = query.eq("payment_mode", params.payment);

  const [{ data: orders }, { data: allOrders }, { data: orderItems }] = await Promise.all([
    query,
    supabase.from("orders").select("id, total_inr, created_at, payment_mode"),
    supabase.from("order_items").select("order_id, category, item_name_snapshot")
  ]);

  const orderRows = orders ?? [];
  const allOrderRows = allOrders ?? [];
  const orderItemRows = orderItems ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const totals = allOrderRows.reduce(
    (acc, order) => {
      acc.totalRevenue += Number(order.total_inr);
      acc.totalOrders += 1;
      if (order.created_at.startsWith(today)) acc.todaysOrders += 1;
      acc.paymentCounts[order.payment_mode] = (acc.paymentCounts[order.payment_mode] ?? 0) + 1;
      const hour = new Date(order.created_at).getHours();
      acc.hourCounts[hour] = (acc.hourCounts[hour] ?? 0) + 1;
      const day = order.created_at.slice(0, 10);
      acc.revenueByDate[day] = (acc.revenueByDate[day] ?? 0) + Number(order.total_inr);
      return acc;
    },
    {
      totalRevenue: 0,
      totalOrders: 0,
      todaysOrders: 0,
      paymentCounts: {} as Record<string, number>,
      hourCounts: {} as Record<number, number>,
      revenueByDate: {} as Record<string, number>
    }
  );

  const pizzaCounts = orderItemRows
    .filter((item) => item.category === "pizza")
    .reduce<Record<string, number>>((acc, item) => {
      acc[item.item_name_snapshot] = (acc[item.item_name_snapshot] ?? 0) + 1;
      return acc;
    }, {});

  const topSellingPizza = Object.entries(pizzaCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "No orders yet";
  const busiestHourRaw = Object.entries(totals.hourCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const busiestHour = busiestHourRaw ? `${String(busiestHourRaw).padStart(2, "0")}:00` : "No orders yet";
  const averageOrderValue = totals.totalOrders ? totals.totalRevenue / totals.totalOrders : 0;

  const paymentDistribution = ["cash", "card", "upi"].map((label) => ({
    label: label.toUpperCase(),
    count: totals.paymentCounts[label] ?? 0
  }));

  const revenueTrend = Object.entries(totals.revenueByDate)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7)
    .map(([date, value]) => ({ date, value }));

  const exportHref = `/api/admin/export?${new URLSearchParams(
    Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1]))
  ).toString()}`;

  return (
    <section className="px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <AdminDashboard
          exportHref={exportHref}
          filters={params}
          metrics={{
            totalRevenue: totals.totalRevenue,
            totalOrders: totals.totalOrders,
            averageOrderValue,
            todaysOrders: totals.todaysOrders,
            topSellingPizza,
            busiestHour,
            paymentDistribution,
            revenueTrend,
            orders: orderRows.map((order) => ({ ...order, total_inr: Number(order.total_inr) }))
          }}
        />
      </div>
    </section>
  );
}
