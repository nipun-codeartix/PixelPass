import Link from "next/link";
import { Trash2 } from "lucide-react";
import { getCartLines } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { removeFromCartAction, updateCartItemAction } from "../../actions/cart-actions";

export default async function CartPage() {
  const { lines, subtotalCents } = await getCartLines();

  if (lines.length === 0) {
    return (
      <div className="container-x py-24">
        <p className="eyebrow">Cart</p>
        <h1 className="display-h2 mt-3">Your cart is empty.</h1>
        <p className="mt-3 max-w-md text-base text-ink-muted">
          Browse the catalog to find a digital good worth taking home.
        </p>
        <div className="mt-8">
          <Link href="/products" className="btn-primary">
            Browse the collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-wide py-16">
      <div className="flex flex-col gap-3">
        <p className="eyebrow">Cart</p>
        <h1 className="display-h2">Review your selection.</h1>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="glass divide-y divide-white/40">
            {lines.map((line) => (
              <div key={line.productId} className="flex flex-col gap-4 p-5 sm:flex-row sm:gap-5 md:p-6">
                <Link
                  href={`/products/${line.product.slug}`}
                  className="block h-32 w-full shrink-0 overflow-hidden rounded-xl bg-cream-100 sm:h-24 sm:w-32"
                >
                  <img src={line.product.image_url} alt={line.product.title} className="h-full w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/products/${line.product.slug}`} className="font-display text-xl font-bold tracking-tight transition hover:underline">
                        {line.product.title}
                      </Link>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-ink-subtle">
                        {line.product.category}
                      </p>
                    </div>
                    <p className="font-display text-base font-bold tracking-tight">{formatPrice(line.subtotalCents)}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <form action={updateCartItemAction} className="flex items-center gap-2">
                      <input type="hidden" name="productId" value={line.productId} />
                      <label className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Qty</label>
                      <input
                        name="quantity"
                        type="number"
                        min={1}
                        max={99}
                        defaultValue={line.quantity}
                        className="w-16 rounded-xl border border-ink/12 bg-white/80 px-3 py-1.5 text-sm focus:border-ink/40 focus:outline-none"
                      />
                      <button className="btn-ghost text-xs">Update</button>
                    </form>
                    <form action={removeFromCartAction}>
                      <input type="hidden" name="productId" value={line.productId} />
                      <button type="submit" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-ink">
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="glass sticky top-24 p-6 md:p-8">
            <p className="eyebrow">Summary</p>
            <div className="mt-6 space-y-3 text-sm text-ink-muted">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-ink">{formatPrice(subtotalCents)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Taxes</span>
                <span className="text-ink-subtle">Calculated at checkout</span>
              </div>
            </div>
            <div className="mt-6 border-t border-white/40 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-ink-muted">Total</span>
                <span className="font-display text-3xl font-extrabold tracking-tight">{formatPrice(subtotalCents)}</span>
              </div>
            </div>
            <Link href="/checkout" className="btn-primary mt-6 w-full">
              Continue to checkout
            </Link>
            <Link href="/products" className="btn-ghost mt-2 w-full">
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
