import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getCartCount } from "@/lib/cart";

export function StoreHeader() {
  const count = getCartCount();
  return (
    <header className="sticky top-0 z-30 border-b border-ink/8 bg-cream-50/80 backdrop-blur">
      <div className="container-wide flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-cream-50">
            <span className="font-display text-base leading-none">O</span>
          </div>
          <span className="font-display text-lg tracking-tight">Olemark</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-ink-muted md:flex">
          <Link href="/products" className="hover:text-ink">
            All goods
          </Link>
          <Link href="/products?category=Templates" className="hover:text-ink">
            Templates
          </Link>
          <Link href="/products?category=Fonts" className="hover:text-ink">
            Fonts
          </Link>
          <Link href="/products?category=Presets" className="hover:text-ink">
            Presets
          </Link>
          <Link href="/products?category=Ebooks" className="hover:text-ink">
            Ebooks
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2 text-sm text-ink transition hover:border-ink/30"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-medium text-cream-50">
              {count}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
