import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, DollarSign, Package, ShoppingBag, Users } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { countProducts } from "@/lib/products";
import { countCustomers, countNewsletterSubscribers } from "@/lib/customers";
import { countOrders, recentOrders, totalRevenueCents } from "@/lib/orders";
import { formatPrice, formatDateShort } from "@/lib/format";

export default async function AdminDashboard() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const [products, customers, newsletter, orders, revenue, recent] = await Promise.all([
    countProducts(),
    countCustomers(),
    countNewsletterSubscribers(),
    countOrders(),
    totalRevenueCents(),
    recentOrders(6),
  ]);

  const stats = [
    { label: "Revenue", value: formatPrice(revenue), icon: DollarSign },
    { label: "Orders", value: orders.toString(), icon: ShoppingBag },
    { label: "Customers", value: customers.toString(), icon: Users, sub: `${newsletter} subscribed` },
    { label: "Products", value: products.toString(), icon: Package },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="display-h2 mt-3">Hi {admin.name.split(" ")[0]} — here&apos;s your shop today.</h1>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          New product
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="glass flex flex-col gap-3 p-6">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{s.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-ink-muted shadow-soft backdrop-blur">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-ink">
                {s.value}
              </p>
              {s.sub ? <p className="text-xs text-ink-muted">{s.sub}</p> : null}
            </div>
          );
        })}
      </div>

      <div className="glass overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/40 px-6 py-5">
          <div>
            <p className="eyebrow">Activity</p>
            <h2 className="font-display text-2xl font-bold tracking-tight">Recent orders</h2>
          </div>
          <Link href="/admin/orders" className="text-sm font-medium text-ink-muted transition hover:text-ink">
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-ink-muted">
            No orders yet. Once customers check out, you&apos;ll see them here.
          </div>
        ) : (
          <div>
            <div className="hidden sm:grid table-head grid-cols-[1.3fr_1.7fr_0.7fr_0.9fr_0.9fr]">
              <span>Reference</span>
              <span>Customer</span>
              <span>Items</span>
              <span>Total</span>
              <span>Placed</span>
            </div>
            {recent.map((o) => (
              <Link
                key={o.id}
                href={`/admin/customers/${o.customer_id}`}
                className="hidden sm:grid table-row grid-cols-[1.3fr_1.7fr_0.7fr_0.9fr_0.9fr] hover:bg-white/70"
              >
                <span className="font-mono text-xs font-semibold text-ink">{o.reference}</span>
                <span>
                  <span className="block font-medium text-ink">{o.customer_name}</span>
                  <span className="block text-xs text-ink-muted">{o.customer_email}</span>
                </span>
                <span className="text-ink-muted">{o.item_count}</span>
                <span className="font-semibold tracking-tight">{formatPrice(o.total_cents)}</span>
                <span className="text-ink-muted">{formatDateShort(o.created_at)}</span>
              </Link>
            ))}
            <ul className="divide-y divide-white/40 sm:hidden">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/customers/${o.customer_id}`}
                    className="flex items-start justify-between gap-3 px-4 py-4 transition hover:bg-white/70"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                        {o.reference}
                      </p>
                      <p className="mt-1 font-semibold text-ink">{o.customer_name}</p>
                      <p className="text-[11px] text-ink-muted">
                        {o.item_count} items · {formatDateShort(o.created_at)}
                      </p>
                    </div>
                    <p className="font-display text-base font-bold tracking-tight text-ink">
                      {formatPrice(o.total_cents)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
