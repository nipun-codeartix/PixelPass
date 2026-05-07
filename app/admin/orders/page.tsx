import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/orders";
import { formatPrice, formatDate } from "@/lib/format";

export default async function AdminOrdersPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const orders = await listOrders();

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Sales</p>
        <h1 className="display-h2 mt-3">Orders</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Every checkout — including the customer behind it.
        </p>
      </div>

      <div className="card overflow-hidden">
        {orders.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-ink-muted">
            No orders yet. Once a customer checks out, you&apos;ll see them here.
          </div>
        ) : (
          <>
            <div className="table-head grid-cols-[1.4fr_2fr_0.7fr_0.9fr_1.2fr_0.9fr]">
              <span>Reference</span>
              <span>Customer</span>
              <span>Items</span>
              <span>Total</span>
              <span>Placed</span>
              <span>Status</span>
            </div>
            {orders.map((o) => (
              <div key={o.id} className="table-row grid-cols-[1.4fr_2fr_0.7fr_0.9fr_1.2fr_0.9fr]">
                <span className="font-mono text-xs text-ink">{o.reference}</span>
                <span>
                  <span className="block text-ink">{o.customer_name}</span>
                  <span className="block text-xs text-ink-muted">{o.customer_email}</span>
                </span>
                <span className="text-ink-muted">{o.item_count}</span>
                <span className="font-medium tracking-tight">{formatPrice(o.total_cents)}</span>
                <span className="text-ink-muted">{formatDate(o.created_at)}</span>
                <span>
                  <span className="badge-accent capitalize">{o.status}</span>
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
