import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ash/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold uppercase tracking-[0.22em] text-paper">
          SliceMatic
        </Link>
        <nav className="flex items-center gap-6 text-sm text-mist">
          <Link href="/order" className="hover:text-paper">
            Order
          </Link>
          <Link href="/login" className="hover:text-paper">
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}
