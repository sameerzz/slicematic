import { formatCurrency } from "@/lib/utils";

type DashboardOrder = {
  id: string;
  customer_name_snapshot: string;
  customer_phone_snapshot: string;
  payment_mode: string;
  total_inr: number;
  created_at: string;
  quantity: number;
};

type DashboardMetrics = {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  todaysOrders: number;
  topSellingPizza: string;
  busiestHour: string;
  paymentDistribution: Array<{ label: string; count: number }>;
  revenueTrend: Array<{ date: string; value: number }>;
  orders: DashboardOrder[];
};

export function AdminDashboard({
  metrics,
  exportHref,
  filters
}: {
  metrics: DashboardMetrics;
  exportHref: string;
  filters: { from?: string; to?: string; payment?: string };
}) {
  const maxRevenue = Math.max(...metrics.revenueTrend.map((item) => item.value), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-amberglow">Admin overview</p>
          <h1 className="mt-3 text-4xl font-semibold text-paper">Store pulse and order analytics.</h1>
        </div>
        <a href={exportHref} className="rounded-full border border-white/15 px-5 py-3 text-sm text-paper hover:border-white/30">
          Export CSV
        </a>
      </div>

      <form className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-5 md:grid-cols-4">
        <label className="space-y-2 text-sm">
          <span className="text-mist">From date</span>
          <input
            type="date"
            name="from"
            defaultValue={filters.from}
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-paper"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-mist">To date</span>
          <input
            type="date"
            name="to"
            defaultValue={filters.to}
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-paper"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-mist">Payment mode</span>
          <select
            name="payment"
            defaultValue={filters.payment ?? ""}
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-paper"
          >
            <option value="">All</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
          </select>
        </label>
        <div className="flex items-end">
          <button className="rounded-full bg-ember px-5 py-3 text-sm font-medium text-white">Apply filters</button>
        </div>
      </form>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total revenue", value: formatCurrency(metrics.totalRevenue) },
          { label: "Total orders", value: String(metrics.totalOrders) },
          { label: "Average order value", value: formatCurrency(metrics.averageOrderValue) },
          { label: "Today's orders", value: String(metrics.todaysOrders) }
        ].map((card) => (
          <div key={card.label} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-mist">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold text-paper">{card.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-mist">Revenue trend</p>
              <h2 className="mt-2 text-2xl font-semibold text-paper">Daily totals</h2>
            </div>
            <div className="text-right text-sm text-mist">
              <p>Top-selling pizza: {metrics.topSellingPizza}</p>
              <p>Busiest hour: {metrics.busiestHour}</p>
            </div>
          </div>
          <div className="mt-6 flex h-56 items-end gap-3">
            {metrics.revenueTrend.map((item) => (
              <div key={item.date} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-2xl bg-gradient-to-t from-ember to-amberglow"
                  style={{ height: `${Math.max((item.value / maxRevenue) * 100, 6)}%` }}
                />
                <span className="text-xs text-mist">{item.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-mist">Payment mode distribution</p>
          <div className="mt-5 space-y-4">
            {metrics.paymentDistribution.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-paper">{item.label}</span>
                  <span className="text-mist">{item.count}</span>
                </div>
                <div className="h-3 rounded-full bg-white/10">
                  <div
                    className="h-3 rounded-full bg-amberglow"
                    style={{
                      width: `${metrics.totalOrders ? (item.count / metrics.totalOrders) * 100 : 0}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-2xl font-semibold text-paper">Orders</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-mist">
              <tr>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Phone</th>
                <th className="px-3 py-3">Qty</th>
                <th className="px-3 py-3">Payment</th>
                <th className="px-3 py-3">Total</th>
                <th className="px-3 py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {metrics.orders.map((order) => (
                <tr key={order.id} className="border-t border-white/10">
                  <td className="px-3 py-3 text-paper">{order.customer_name_snapshot}</td>
                  <td className="px-3 py-3 text-mist">{order.customer_phone_snapshot}</td>
                  <td className="px-3 py-3 text-mist">{order.quantity}</td>
                  <td className="px-3 py-3 capitalize text-mist">{order.payment_mode}</td>
                  <td className="px-3 py-3 text-paper">{formatCurrency(order.total_inr)}</td>
                  <td className="px-3 py-3 text-mist">{new Date(order.created_at).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
