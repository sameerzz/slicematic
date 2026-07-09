import Link from "next/link";

export function LandingHero() {
  return (
    <section
      className="relative min-h-[82vh] overflow-hidden bg-cover bg-center px-6 py-20 md:py-28"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(17,17,17,0.88) 0%, rgba(17,17,17,0.66) 45%, rgba(17,17,17,0.18) 100%), url('https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=1800&q=85')"
      }}
    >
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ash to-transparent" />
      <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-16">
        <div className="max-w-3xl space-y-8">
          <p className="text-xs uppercase tracking-[0.24em] text-amberglow">New Ashok Nagar pizza kitchen</p>
          <div className="space-y-5">
            <h1 className="text-5xl font-semibold leading-tight text-paper md:text-7xl">SliceMatic</h1>
            <p className="max-w-2xl text-lg leading-8 text-paper/90">
              Fresh bases, bold toppings, hot delivery, and a simple checkout for pizza nights across East Delhi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/order"
              className="rounded-full bg-ember px-6 py-3 text-sm font-medium text-white transition hover:bg-[#d95c40]"
            >
              Order now
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-paper transition hover:border-white/30"
            >
              Login
            </Link>
          </div>
        </div>
        <div className="grid max-w-4xl gap-3 text-sm text-paper/90 sm:grid-cols-3">
          <div className="border-l border-amberglow/60 pl-4">Open daily, 11 AM to 11 PM</div>
          <div className="border-l border-amberglow/60 pl-4">10% off on 5 or more pizzas</div>
          <div className="border-l border-amberglow/60 pl-4">Cash, Card, and UPI accepted</div>
        </div>
      </div>
    </section>
  );
}
