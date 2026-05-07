import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Check, Download, ShieldCheck, Sparkles } from "lucide-react";
import { getProductBySlug, listProducts } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { ProductCard } from "@/components/storefront/product-card";
import { addToCartAction } from "../../../actions/cart-actions";

export default async function ProductDetail({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product || product.status !== "published") notFound();

  const related = (await listProducts({ onlyPublished: true, category: product.category }))
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  return (
    <div className="container-wide py-16">
      <Link href="/products" className="text-sm text-ink-muted hover:text-ink">
        ← Back to all goods
      </Link>

      <div className="mt-10 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-ink/8 bg-cream-100">
            <img
              src={product.image_url}
              alt={product.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="flex items-center gap-2">
            <span className="badge">{product.category}</span>
            {product.featured ? <span className="badge-accent">Featured</span> : null}
          </div>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">
            {product.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">{product.tagline}</p>

          <div className="mt-8 flex items-baseline gap-3">
            <span className="font-display text-4xl tracking-tight">{formatPrice(product.price_cents)}</span>
            <span className="text-sm text-ink-subtle">USD · one-time</span>
          </div>

          <form action={addToCartAction} className="mt-8 flex flex-col gap-3">
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="redirectTo" value="/cart" />
            <button className="btn-primary w-full" type="submit">
              Add to cart
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <Link href="/cart" className="btn-secondary w-full">
              View cart
            </Link>
          </form>

          <div className="mt-10 grid gap-3 text-sm text-ink-muted">
            <div className="flex items-start gap-3">
              <Download className="mt-0.5 h-4 w-4 text-accent" />
              <span>Instant download after checkout — secure ZIP delivery.</span>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-accent" />
              <span>Lifetime, single-team license. Use commercially.</span>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-4 w-4 text-accent" />
              <span>Free updates for life. Email support included.</span>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-20 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="eyebrow">Details</p>
          <h2 className="display-h2 mt-3">What you&apos;ll get</h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-muted">
            {product.description.split("\n\n").map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
        <aside className="md:col-span-5">
          <div className="card p-8">
            <p className="eyebrow">Includes</p>
            <ul className="mt-6 space-y-3 text-sm text-ink">
              {[
                "Source files (Figma, Sketch or native format)",
                "Production-ready exports",
                "Documentation & quick-start guide",
                "Lifetime license, free updates",
                "Priority email support",
              ].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 text-accent" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      {related.length > 0 ? (
        <section className="mt-24">
          <p className="eyebrow">More in {product.category}</p>
          <h2 className="display-h2 mt-3">You might also like</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
