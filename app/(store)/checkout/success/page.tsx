import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Download } from "lucide-react";
import { getOrderByReference } from "@/lib/orders";
import { getProductById } from "@/lib/products";
import { formatPrice, formatDate } from "@/lib/format";

type SearchParams = { ref?: string };

export default async function SuccessPage({ searchParams }: { searchParams: SearchParams }) {
  const ref = searchParams.ref;
  if (!ref) notFound();

  const order = await getOrderByReference(ref);
  if (!order) notFound();

  const productMap = new Map(
    (await Promise.all(order.items.map((item) => getProductById(item.product_id))))
      .filter((p): p is NonNullable<typeof p> => p !== null)
      .map((p) => [p.id, p])
  );

  return (
    <div className="container-x py-20">
      <div className="glass mx-auto max-w-2xl p-10 md:p-14">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="eyebrow mt-6">Order confirmed</p>
          <h1 className="display-h2 mt-3 font-bold">Thank you, {order.customer.name.split(" ")[0]}.</h1>
          {order.customer.customer_number && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3 py-1 font-mono text-xs font-semibold text-ink-muted backdrop-blur">
              Customer #{order.customer.customer_number}
            </p>
          )}
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted md:text-base">
            We&apos;ve emailed your receipt and download links to{" "}
            <span className="text-ink">{order.customer.email}</span>. Your goods are
            ready below.
          </p>
        </div>

        <div className="glass-sm mt-10 px-5 py-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Reference</p>
              <p className="mt-1 font-mono text-base font-semibold text-ink">{order.reference}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Placed</p>
              <p className="mt-1 text-base font-medium text-ink">{formatDate(order.created_at)}</p>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <p className="eyebrow">Your downloads</p>
          <ul className="mt-4 divide-y divide-ink/8">
            {order.items.map((item) => {
              const product = productMap.get(item.product_id);
              return (
                <li key={item.id} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-medium text-ink">{item.title_snapshot}</p>
                    <p className="text-xs text-ink-muted">
                      Qty {item.quantity} · {formatPrice(item.price_cents)}
                    </p>
                  </div>
                  <a
                    href={product?.file_url ?? "#"}
                    className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm text-ink hover:border-ink/40"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-white/40 pt-6">
          <span className="text-sm font-medium text-ink-muted">Total paid</span>
          <span className="font-display text-3xl font-extrabold tracking-tight">{formatPrice(order.total_cents)}</span>
        </div>

        <div className="mt-10 flex justify-center">
          <Link href="/products" className="btn-secondary">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
