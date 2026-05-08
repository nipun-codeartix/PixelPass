import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { listCustomers } from "@/lib/customers";
import { formatDate } from "@/lib/format";
import { ExportCustomersButton } from "./export-button";

export default async function AdminCustomersPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const customers = await listCustomers();

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Audience</p>
          <h1 className="display-h2 mt-3">Customers</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Click a row to view orders, edit details, and set warranty periods.
          </p>
        </div>
        <ExportCustomersButton customers={customers} />
      </div>

      <div className="glass overflow-hidden">
        {customers.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-ink-muted">
            No customers yet. They&apos;ll show up after the first checkout.
          </div>
        ) : (
          <>
            <div className="hidden sm:grid table-head grid-cols-[1.1fr_1.6fr_2fr_0.9fr_0.9fr_1fr_24px]">
              <span>Customer #</span>
              <span>Name</span>
              <span>Email</span>
              <span>Country</span>
              <span>Newsletter</span>
              <span>Joined</span>
              <span aria-hidden />
            </div>
            {customers.map((c) => (
              <Link
                key={c.id}
                href={`/admin/customers/${c.id}`}
                className="hidden sm:grid table-row grid-cols-[1.1fr_1.6fr_2fr_0.9fr_0.9fr_1fr_24px] hover:bg-white/70"
              >
                <span className="font-mono text-xs font-semibold text-ink">{c.customer_number ?? "—"}</span>
                <span className="font-medium text-ink">{c.name}</span>
                <span className="truncate text-ink-muted">{c.email}</span>
                <span className="text-ink-muted">{c.country ?? "—"}</span>
                <span>
                  {c.newsletter ? <span className="badge-accent">Yes</span> : <span className="badge">No</span>}
                </span>
                <span className="text-ink-muted">{formatDate(c.created_at)}</span>
                <ChevronRight className="h-4 w-4 text-ink-subtle" />
              </Link>
            ))}
            <ul className="divide-y divide-white/40 sm:hidden">
              {customers.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/admin/customers/${c.id}`}
                    className="flex items-start justify-between gap-3 px-4 py-4 transition hover:bg-white/70"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                        {c.customer_number ?? "—"}
                      </p>
                      <p className="mt-1 font-semibold text-ink">{c.name}</p>
                      <p className="truncate text-xs text-ink-muted">{c.email}</p>
                      <p className="mt-1 text-[11px] text-ink-subtle">
                        {c.country ?? "—"} · Joined {formatDate(c.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      {c.newsletter ? (
                        <span className="badge-accent">Sub</span>
                      ) : (
                        <span className="badge">No</span>
                      )}
                      <ChevronRight className="h-4 w-4 text-ink-subtle" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
