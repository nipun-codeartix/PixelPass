import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/orders";
import { formatPrice, formatDate, formatDateOnly } from "@/lib/format";

export default async function AdminOrdersPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const orders = await listOrders();
  const now = Date.now();

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Sales</p>
        <h1 className="display-h2 mt-3">Orders</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Every checkout — including the customer behind it. Click a customer to manage warranty.
        </p>
      </div>

      <div className="glass overflow-hidden">
        {orders.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-ink-muted">
            No orders yet. Once a customer checks out, you&apos;ll see them here.
          </div>
        ) : (
          <>
            <div className="hidden sm:grid table-head grid-cols-[1.3fr_1.9fr_0.6fr_0.9fr_1.1fr_1fr_0.7fr]">
              <span>Reference</span>
              <span>Customer</span>
              <span>Items</span>
              <span>Total</span>
              <span>Placed</span>
              <span>Warranty</span>
              <span>Status</span>
            </div>
            {orders.map((o) => {
              const warrantyActive = o.warranty_until !== null && o.warranty_until > now;
              return (
                <div
                  key={o.id}
                  className="hidden sm:grid table-row grid-cols-[1.3fr_1.9fr_0.6fr_0.9fr_1.1fr_1fr_0.7fr]"
                >
                  <span className="font-mono text-xs font-semibold text-ink">{o.reference}</span>
                  <span>
                    <Link
                      href={`/admin/customers/${o.customer_id}`}
                      className="block font-medium text-ink transition hover:underline"
                    >
                      {o.customer_name}
                    </Link>
                    <span className="block text-xs text-ink-muted">{o.customer_email}</span>
                    {o.customer_number && (
                      <span className="mt-0.5 inline-block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                        {o.customer_number}
                      </span>
                    )}
                  </span>
                  <span className="text-ink-muted">{o.item_count}</span>
                  <span className="font-semibold tracking-tight">{formatPrice(o.total_cents)}</span>
                  <span className="text-ink-muted">{formatDate(o.created_at)}</span>
                  <span>
                    {o.warranty_until ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs ${warrantyActive ? "text-accent" : "text-ink-subtle"}`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {formatDateOnly(o.warranty_until)}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-subtle">—</span>
                    )}
                  </span>
                  <span>
                    <span className="badge-accent capitalize">{o.status}</span>
                  </span>
                </div>
              );
            })}

            <ul className="divide-y divide-white/40 sm:hidden">
              {orders.map((o) => {
                const warrantyActive = o.warranty_until !== null && o.warranty_until > now;
                return (
                  <li key={o.id} className="space-y-2 px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                          {o.reference}
                        </p>
                        <Link
                          href={`/admin/customers/${o.customer_id}`}
                          className="mt-1 block font-semibold text-ink transition hover:underline"
                        >
                          {o.customer_name}
                        </Link>
                        <p className="truncate text-xs text-ink-muted">{o.customer_email}</p>
                      </div>
                      <p className="font-display text-base font-bold tracking-tight text-ink">
                        {formatPrice(o.total_cents)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                      <span>{o.item_count} items</span>
                      <span>·</span>
                      <span>{formatDate(o.created_at)}</span>
                      {o.warranty_until && (
                        <>
                          <span>·</span>
                          <span
                            className={`inline-flex items-center gap-1 ${warrantyActive ? "text-accent" : "text-ink-subtle"}`}
                          >
                            <ShieldCheck className="h-3 w-3" />
                            {formatDateOnly(o.warranty_until)}
                          </span>
                        </>
                      )}
                      <span className="ml-auto">
                        <span className="badge-accent capitalize">{o.status}</span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
