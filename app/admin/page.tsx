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

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card flex flex-col gap-3 p-6">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{s.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream-100 text-ink-muted">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="font-display text-3xl tracking-tight">{s.value}</p>
              {s.sub ? <p className="text-xs text-ink-muted">{s.sub}</p> : null}
            </div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
          <div>
            <p className="eyebrow">Activity</p>
            <h2 className="font-display text-2xl tracking-tight">Recent orders</h2>
          </div>
          <Link href="/admin/orders" className="text-sm text-ink-muted hover:text-ink">
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-ink-muted">
            No orders yet. Once customers check out, you&apos;ll see them here.
          </div>
        ) : (
          <div>
            <div className="table-head grid-cols-[1.4fr_1.6fr_1fr_1fr_1fr]">
              <span>Reference</span>
              <span>Customer</span>
              <span>Items</span>
              <span>Total</span>
              <span>Placed</span>
            </div>
            {recent.map((o) => (
              <div key={o.id} className="table-row grid-cols-[1.4fr_1.6fr_1fr_1fr_1fr]">
                <span className="font-mono text-xs">{o.reference}</span>
                <span>
                  <span className="block text-ink">{o.customer_name}</span>
                  <span className="block text-xs text-ink-muted">{o.customer_email}</span>
                </span>
                <span className="text-ink-muted">{o.item_count}</span>
                <span className="font-medium tracking-tight">{formatPrice(o.total_cents)}</span>
                <span className="text-ink-muted">{formatDateShort(o.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
