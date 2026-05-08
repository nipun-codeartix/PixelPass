import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { getCustomerById } from "@/lib/customers";
import { listOrdersByCustomer } from "@/lib/orders";
import {
  formatDate,
  formatDateOnly,
  formatPrice,
  toDateInputValue,
} from "@/lib/format";
import { CustomerEditForm } from "./edit-form";
import { WarrantyForm } from "./warranty-form";

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const id = Number(params.id);
  if (!Number.isFinite(id) || id <= 0) notFound();

  const customer = await getCustomerById(id);
  if (!customer) notFound();

  const orders = await listOrdersByCustomer(id);
  const totalSpentCents = orders.reduce((sum, o) => sum + o.total_cents, 0);
  const now = Date.now();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <Link
          href="/admin/customers"
          className="inline-flex w-fit items-center gap-2 text-xs font-medium text-ink-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All customers
        </Link>
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Customer</p>
            <h1 className="display-h2 mt-3">{customer.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="badge font-mono">{customer.customer_number ?? "—"}</span>
              {customer.newsletter ? (
                <span className="badge-accent">Newsletter</span>
              ) : (
                <span className="badge">No newsletter</span>
              )}
              <span className="badge">Joined {formatDate(customer.created_at)}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:max-w-md md:grid-cols-2">
            <div className="glass-sm px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
                Orders
              </p>
              <p className="mt-1 font-display text-2xl font-bold tracking-tight">
                {orders.length}
              </p>
            </div>
            <div className="glass-sm px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
                Lifetime spend
              </p>
              <p className="mt-1 font-display text-2xl font-bold tracking-tight">
                {formatPrice(totalSpentCents)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="glass p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold tracking-tight">Details</h2>
            <span className="text-xs text-ink-subtle">Editable</span>
          </div>
          <div className="mt-5">
            <CustomerEditForm customer={customer} />
          </div>
        </section>

        <aside className="glass space-y-3 p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-bold tracking-tight">Identity</h2>
          <dl className="mt-2 space-y-3 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">Customer #</dt>
              <dd className="font-mono font-semibold text-ink">
                {customer.customer_number ?? "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">Email</dt>
              <dd className="truncate text-right text-ink">{customer.email}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">Country</dt>
              <dd className="text-ink">{customer.country ?? "—"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">Newsletter</dt>
              <dd className="text-ink">
                {customer.newsletter ? "Subscribed" : "Not subscribed"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">Joined</dt>
              <dd className="text-ink">{formatDate(customer.created_at)}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <section className="glass overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-white/40 px-6 py-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight">Order history</h2>
            <p className="mt-1 text-sm text-ink-muted">
              All orders this customer has placed. Set or clear a warranty period inline.
            </p>
          </div>
          <p className="text-xs text-ink-subtle">
            {orders.length} {orders.length === 1 ? "order" : "orders"} · {formatPrice(totalSpentCents)}
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-ink-muted">
            No orders yet for this customer.
          </div>
        ) : (
          <div className="divide-y divide-white/40">
            {orders.map((order) => {
              const warrantyValue = toDateInputValue(order.warranty_until);
              const warrantyActive =
                order.warranty_until !== null && order.warranty_until > now;
              return (
                <div
                  key={order.id}
                  className="grid gap-4 px-4 py-5 sm:px-6 md:grid-cols-[1fr_auto] md:items-center"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-ink">
                        {order.reference}
                      </span>
                      <span className="badge-accent capitalize">{order.status}</span>
                      {order.warranty_until && (
                        <span
                          className={`badge gap-1 ${warrantyActive ? "text-accent" : "text-ink-subtle"}`}
                        >
                          <ShieldCheck className="h-3 w-3" />
                          {warrantyActive ? "Warranty until" : "Warranty expired"}{" "}
                          {formatDateOnly(order.warranty_until)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                      <span>
                        <span className="font-semibold text-ink">{formatPrice(order.total_cents)}</span>
                        {" · "}
                        {order.item_count} {order.item_count === 1 ? "item" : "items"}
                      </span>
                      <span>Placed {formatDate(order.created_at)}</span>
                    </div>
                  </div>
                  <WarrantyForm
                    orderId={order.id}
                    customerId={customer.id}
                    warrantyValue={warrantyValue}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
