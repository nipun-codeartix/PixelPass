"use client";

import { useFormState, useFormStatus } from "react-dom";
import {
  updateCustomerAction,
  type CustomerFormState,
} from "@/app/actions/admin-actions";
import type { Customer } from "@/lib/types";

const initialState: CustomerFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Saving…" : "Save changes"}
    </button>
  );
}

export function CustomerEditForm({ customer }: { customer: Customer }) {
  const action = updateCustomerAction.bind(null, customer.id);
  const [state, formAction] = useFormState(action, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input
            id="name"
            name="name"
            defaultValue={customer.name}
            className="input mt-2"
            required
          />
          {state.errors?.name && (
            <p className="mt-2 text-xs text-red-600">{state.errors.name}</p>
          )}
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={customer.email}
            className="input mt-2"
            required
          />
          {state.errors?.email && (
            <p className="mt-2 text-xs text-red-600">{state.errors.email}</p>
          )}
        </div>
      </div>
      <div>
        <label htmlFor="country" className="label">Country</label>
        <input
          id="country"
          name="country"
          defaultValue={customer.country ?? ""}
          className="input mt-2"
          placeholder="—"
        />
      </div>
      <label className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white/60 px-4 py-3 backdrop-blur">
        <input
          type="checkbox"
          name="newsletter"
          defaultChecked={customer.newsletter === 1}
          className="mt-0.5 h-4 w-4"
        />
        <span className="text-sm">
          <span className="font-semibold text-ink">Newsletter subscribed</span>
          <span className="block text-xs text-ink-muted">
            Toggle whether this customer is opted in to marketing.
          </span>
        </span>
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-subtle">
          {state.success
            ? "Saved."
            : state.message
              ? state.message
              : "Changes save instantly to the customer record."}
        </p>
        <SubmitButton />
      </div>
    </form>
  );
}
