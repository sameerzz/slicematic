import Link from "next/link";

import { CustomerLoginForm } from "@/components/customer-login-form";
import { Panel } from "@/components/ui/panel";

export default function LoginPage() {
  return (
    <section className="px-6 py-16">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <p className="text-xs uppercase tracking-[0.24em] text-amberglow">SliceMatic account</p>
          <h1 className="text-4xl font-semibold text-paper md:text-5xl">Sign in for faster checkout.</h1>
          <p className="text-lg leading-8 text-mist">
            Save time on your next order and keep your SliceMatic visits under one account.
          </p>
          <Link href="/order" className="inline-flex rounded-full border border-white/15 px-5 py-3 text-sm text-paper hover:border-white/30">
            Continue without login
          </Link>
        </div>
        <Panel>
          <CustomerLoginForm />
        </Panel>
      </div>
    </section>
  );
}
