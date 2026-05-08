import Link from "next/link";
import { redirect } from "next/navigation";
import { getCartLines } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { CheckoutForm } from "./checkout-form";

export default async function CheckoutPage() {
  const { lines, subtotalCents } = await getCartLines();
  if (lines.length === 0) {
    redirect("/cart");
  }

  return (
    <div className="container-wide py-16">
      <Link href="/cart" className="text-sm text-ink-muted hover:text-ink">
        ← Back to cart
      </Link>
      <div className="mt-6 flex flex-col gap-3">
        <p className="eyebrow">Checkout</p>
        <h1 className="display-h2">Tell us where to send your goods.</h1>
        <p className="max-w-xl text-sm leading-relaxed text-ink-muted md:text-base">
          We only collect what we need to deliver your purchase. No upsells, no
          spam — your email is your library.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CheckoutForm />
        </div>

        <aside className="lg:col-span-5">
          <div className="glass sticky top-24 p-6 md:p-8">
            <p className="eyebrow">Your order</p>
            <ul className="mt-6 space-y-4">
              {lines.map((line) => (
                <li key={line.productId} className="flex items-start gap-4">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                    <img src={line.product.image_url} alt={line.product.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-1 items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{line.product.title}</p>
                      <p className="text-xs text-ink-muted">
                        {line.product.category} · Qty {line.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold tracking-tight text-ink">
                      {formatPrice(line.subtotalCents)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-3 border-t border-white/40 pt-6 text-sm text-ink-muted">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-ink">{formatPrice(subtotalCents)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tax</span>
                <span className="text-ink-subtle">$0.00</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/40 pt-3">
                <span className="text-sm">Total</span>
                <span className="font-display text-3xl font-extrabold tracking-tight text-ink">
                  {formatPrice(subtotalCents)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
