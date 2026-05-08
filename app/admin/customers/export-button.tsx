"use client";

import { Download } from "lucide-react";
import type { Customer } from "@/lib/types";

function toCsv(rows: Customer[]): string {
  const header = ["customer_number", "id", "name", "email", "country", "newsletter", "created_at"];
  const escape = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const lines = rows.map((c) =>
    [
      c.customer_number ?? "",
      c.id,
      c.name,
      c.email,
      c.country ?? "",
      c.newsletter ? "yes" : "no",
      new Date(c.created_at).toISOString(),
    ]
      .map(escape)
      .join(",")
  );
  return [header.join(","), ...lines].join("\n");
}

export function ExportCustomersButton({ customers }: { customers: Customer[] }) {
  function download() {
    const csv = toCsv(customers);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  return (
    <button onClick={download} className="btn-secondary" disabled={customers.length === 0}>
      <Download className="h-4 w-4" />
      Export CSV
    </button>
  );
}
