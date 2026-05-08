import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="mt-24 border-t border-white/40 bg-white/55 backdrop-blur-xl">
      <div className="container-wide grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="brand-mark h-9 w-9">
              <span className="font-display text-lg font-extrabold leading-none">P</span>
            </span>
            <span className="leading-none">
              <span className="brand-text text-xl">Pixel</span>
              <span className="brand-text-suffix text-xl">PASS</span>
            </span>
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted">
            Premium digital goods for the next generation of makers, founders, and
            studios. Crafted with care, licensed for life.
          </p>
        </div>
        <div>
          <p className="eyebrow">Shop</p>
          <ul className="mt-4 space-y-2 text-sm font-medium text-ink-muted">
            <li><Link className="transition hover:text-ink" href="/products">All goods</Link></li>
            <li><Link className="transition hover:text-ink" href="/products?category=Templates">Templates</Link></li>
            <li><Link className="transition hover:text-ink" href="/products?category=Fonts">Fonts</Link></li>
            <li><Link className="transition hover:text-ink" href="/products?category=Presets">Presets</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Company</p>
          <ul className="mt-4 space-y-2 text-sm font-medium text-ink-muted">
            <li><Link className="transition hover:text-ink" href="/admin/login">Admin</Link></li>
            <li><span>License</span></li>
            <li><span>Refunds</span></li>
            <li><span>Contact</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/40">
        <div className="container-wide flex flex-col items-start justify-between gap-2 py-6 text-xs text-ink-subtle md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} PixelPASS Studio. All rights reserved.</p>
          <p>Made with care.</p>
        </div>
      </div>
    </footer>
  );
}
