import Link from "next/link";
import { ArrowUpRight, Sparkles, ShieldCheck, Layers } from "lucide-react";
import { ProductCard } from "@/components/storefront/product-card";
import { listFeatured, listProducts } from "@/lib/products";

export default async function HomePage() {
  const [featured, recent] = await Promise.all([
    listFeatured(3),
    listProducts({ onlyPublished: true }).then((all) => all.slice(0, 6)),
  ]);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="container-wide grid gap-12 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-7">
            <p className="eyebrow">A premium digital pass</p>
            <h1 className="display-h1 mt-5">
              Beautifully crafted digital goods,{" "}
              <span className="italic font-medium text-ink-muted">licensed for life.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base font-normal leading-relaxed text-ink-muted md:text-lg">
              PixelPASS is a curated marketplace for templates, fonts, design systems
              and presets — built for studios, founders, and anyone shipping work that
              deserves taste.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn-primary">
                Browse the collection
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/products?category=Templates" className="btn-secondary">
                Featured templates
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap gap-6 text-sm text-ink-muted">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" />
                Lifetime license
              </div>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-accent" />
                Instant download
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                Free updates
              </div>
            </div>
          </div>
          <div className="md:col-span-5">
            <div className="relative">
              <div className="absolute -inset-6 -z-10 rounded-3xl bg-cream-100 blur-2xl" />
              <div className="grid grid-cols-2 gap-4">
                {featured.slice(0, 2).map((p, i) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    className={`overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-card transition hover:-translate-y-1 ${i === 0 ? "translate-y-6" : ""}`}
                  >
                    <div className="aspect-[3/4] bg-cream-100">
                      <img src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="px-4 py-3">
                      <p className="font-display text-base">{p.title}</p>
                      <p className="text-xs text-ink-muted">{p.category}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-wide pb-12 pt-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">This week</p>
            <h2 className="display-h2 mt-3">Featured goods</h2>
          </div>
          <Link href="/products" className="hidden text-sm text-ink-muted hover:text-ink md:block">
            See all →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="container-wide py-16">
        <div className="rounded-3xl border border-ink/8 bg-white px-8 py-12 shadow-soft md:px-16 md:py-20">
          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                title: "Made by working studios",
                body: "Each item is built and tested by practicing designers and developers — not stock vendors.",
              },
              {
                title: "Lifetime license, free updates",
                body: "Buy once. Get every future revision delivered straight to your library.",
              },
              {
                title: "Tasteful, restrained, useful",
                body: "We curate ruthlessly for craft. If it doesn’t earn its place, it doesn’t ship.",
              },
            ].map((card) => (
              <div key={card.title}>
                <h3 className="font-display text-2xl leading-snug">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-wide pb-24">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">Recently added</p>
            <h2 className="display-h2 mt-3">New in the shop</h2>
          </div>
          <Link href="/products" className="hidden text-sm text-ink-muted hover:text-ink md:block">
            See all →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
