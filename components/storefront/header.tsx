import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getCartCount } from "@/lib/cart";

export function StoreHeader() {
  const count = getCartCount();
  return (
    <header className="sticky top-0 z-30 border-b border-white/40 bg-white/60 backdrop-blur-xl">
      <div className="container-wide flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="brand-mark">
            <span className="font-display text-base font-extrabold leading-none">P</span>
          </span>
          <span className="leading-none">
            <span className="brand-text">Pixel</span>
            <span className="brand-text-suffix">PASS</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-ink-muted lg:flex">
          <Link href="/products" className="transition hover:text-ink">All goods</Link>
          <Link href="/products?category=Templates" className="transition hover:text-ink">Templates</Link>
          <Link href="/products?category=Fonts" className="transition hover:text-ink">Fonts</Link>
          <Link href="/products?category=Presets" className="transition hover:text-ink">Presets</Link>
          <Link href="/products?category=Ebooks" className="transition hover:text-ink">Ebooks</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3 py-2 text-sm font-medium text-ink shadow-soft backdrop-blur transition hover:border-ink/30 hover:bg-white sm:px-4"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-semibold text-cream-50">
              {count}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
