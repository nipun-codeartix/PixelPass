"use client";

import {
  setOrderWarrantyAction,
  clearOrderWarrantyAction,
} from "@/app/actions/admin-actions";

export function WarrantyForm({
  orderId,
  customerId,
  warrantyValue,
}: {
  orderId: number;
  customerId: number;
  warrantyValue: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={setOrderWarrantyAction} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="orderId" value={orderId} />
        <input type="hidden" name="customerId" value={customerId} />
        <input
          type="date"
          name="warrantyUntil"
          defaultValue={warrantyValue}
          className="input max-w-[180px] py-2 text-sm"
        />
        <button type="submit" className="btn-secondary px-4 py-2 text-xs">
          Save warranty
        </button>
      </form>
      {warrantyValue && (
        <form action={clearOrderWarrantyAction}>
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="customerId" value={customerId} />
          <button type="submit" className="btn-ghost px-3 py-2 text-xs">
            Clear
          </button>
        </form>
      )}
    </div>
  );
}
