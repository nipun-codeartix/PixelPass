import { redirect } from "next/navigation";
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
            Everyone who&apos;s checked out. Newsletter opt-ins are tagged for export.
          </p>
        </div>
        <ExportCustomersButton customers={customers} />
      </div>

      <div className="card overflow-hidden">
        {customers.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-ink-muted">
            No customers yet. They&apos;ll show up after the first checkout.
          </div>
        ) : (
          <>
            <div className="table-head grid-cols-[2fr_2fr_1fr_1fr_1.2fr]">
              <span>Name</span>
              <span>Email</span>
              <span>Country</span>
              <span>Newsletter</span>
              <span>Joined</span>
            </div>
            {customers.map((c) => (
              <div key={c.id} className="table-row grid-cols-[2fr_2fr_1fr_1fr_1.2fr]">
                <span className="text-ink">{c.name}</span>
                <span className="text-ink-muted">{c.email}</span>
                <span className="text-ink-muted">{c.country ?? "—"}</span>
                <span>
                  {c.newsletter ? <span className="badge-accent">Subscribed</span> : <span className="badge">No</span>}
                </span>
                <span className="text-ink-muted">{formatDate(c.created_at)}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
