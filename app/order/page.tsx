import { OrderFlow } from "@/components/order-flow";
import { getMenuCatalog } from "@/lib/menu";

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  const catalog = await getMenuCatalog();

  return (
    <section className="px-6 py-12">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs uppercase tracking-[0.24em] text-amberglow">Order online</p>
          <h1 className="text-4xl font-semibold text-paper md:text-5xl">Build your SliceMatic box.</h1>
          <p className="text-lg leading-8 text-mist">
            Pick your quantity, base, pizza, toppings, and payment mode. You will confirm the final bill before placing the order.
          </p>
        </div>
        <OrderFlow catalog={catalog} />
      </div>
    </section>
  );
}
