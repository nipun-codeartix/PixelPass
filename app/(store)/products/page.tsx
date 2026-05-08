import Link from "next/link";
import { ProductCard } from "@/components/storefront/product-card";
import { listCategories, listProducts } from "@/lib/products";

type SearchParams = { category?: string };

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const active = searchParams.category;
  const [categories, products] = await Promise.all([
    listCategories(),
    listProducts({ onlyPublished: true, category: active }),
  ]);

  return (
    <div className="container-wide py-16">
      <div className="flex flex-col gap-3">
        <p className="eyebrow">Catalog</p>
        <h1 className="display-h2">All goods</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted md:text-base">
          A small, considered collection of digital goods. Pick a category to narrow it down.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-2">
        <Link
          href="/products"
          className={`rounded-full border px-4 py-2 text-sm font-medium transition ${!active ? "border-ink bg-ink text-cream-50 shadow-card" : "border-white/60 bg-white/70 text-ink-muted backdrop-blur hover:border-ink/30 hover:text-ink"}`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c}
            href={`/products?category=${encodeURIComponent(c)}`}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${active === c ? "border-ink bg-ink text-cream-50 shadow-card" : "border-white/60 bg-white/70 text-ink-muted backdrop-blur hover:border-ink/30 hover:text-ink"}`}
          >
            {c}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="glass mt-16 px-10 py-20 text-center">
          <p className="font-display text-2xl font-bold">Nothing here yet.</p>
          <p className="mt-2 text-sm text-ink-muted">
            Try another category — or check back soon.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
