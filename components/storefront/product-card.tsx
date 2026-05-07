import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
    >
      <div className="aspect-[4/3] overflow-hidden bg-cream-100">
        <img
          src={product.image_url}
          alt={product.title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col gap-2 px-5 py-5">
        <div className="flex items-center justify-between">
          <span className="badge">{product.category}</span>
          {product.featured ? <span className="badge-accent">Featured</span> : null}
        </div>
        <h3 className="mt-1 font-display text-xl leading-snug tracking-tight">
          {product.title}
        </h3>
        <p className="text-sm leading-relaxed text-ink-muted line-clamp-2">{product.tagline}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-medium tracking-tight text-ink">
            {formatPrice(product.price_cents)}
          </span>
          <span className="text-xs uppercase tracking-[0.18em] text-ink-subtle group-hover:text-ink">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
