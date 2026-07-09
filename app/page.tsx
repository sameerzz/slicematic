import Link from "next/link";

import { LandingHero } from "@/components/landing-hero";
import { Panel } from "@/components/ui/panel";

export default function HomePage() {
  return (
    <>
      <LandingHero />
      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {[
            {
              title: "Signature bases",
              text: "Choose Thin Crust, Thick Crust, Cheese Burst, Whole Wheat, or Multigrain before you pick the main pizza."
            },
            {
              title: "Loaded toppings",
              text: "Add olives, extra cheese, mushrooms, jalapenos, sweet corn, roasted garlic, and more."
            },
            {
              title: "Clear final bill",
              text: "Review your quantity, discount, GST, payment mode, and total before the kitchen receives the order."
            }
          ].map((item) => (
            <Panel key={item.title}>
              <h2 className="text-2xl font-semibold text-paper">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-mist">{item.text}</p>
            </Panel>
          ))}
        </div>
      </section>
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-sm text-mist">
          <span>SliceMatic, New Ashok Nagar</span>
          <Link href="/admin/login" className="hover:text-paper">
            Staff login
          </Link>
        </div>
      </footer>
    </>
  );
}
