"use client";

import { useFormState, useFormStatus } from "react-dom";
import { ArrowUpRight, Lock } from "lucide-react";
import { placeOrderAction, type CheckoutFormState } from "../../actions/checkout-actions";

const initialState: CheckoutFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      <Lock className="h-4 w-4" />
      {pending ? "Processing…" : "Place secure order"}
      {!pending && <ArrowUpRight className="h-4 w-4" />}
    </button>
  );
}

export function CheckoutForm() {
  const [state, formAction] = useFormState(placeOrderAction, initialState);
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="card space-y-6 p-6 md:p-8">
      <div>
        <p className="eyebrow">Customer</p>
        <h2 className="font-display text-2xl tracking-tight">Where should we send it?</h2>
      </div>

      {state.message ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" type="text" className="input" placeholder="Jamie Rivers" required />
          {errors.name ? <p className="text-xs text-red-600">{errors.name}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="input" placeholder="you@studio.com" required />
          {errors.email ? <p className="text-xs text-red-600">{errors.email}</p> : null}
        </div>
      </div>

      <div className="space-y-2">
        <label className="label" htmlFor="country">Country</label>
        <input id="country" name="country" type="text" className="input" placeholder="United States" />
      </div>

      <div className="space-y-2">
        <label className="label" htmlFor="notes">Order notes (optional)</label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          className="input resize-none"
          placeholder="Anything you'd like us to know"
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/8 bg-cream-100 px-4 py-3 text-sm text-ink-muted hover:border-ink/20">
        <input type="checkbox" name="newsletter" value="on" className="mt-0.5 h-4 w-4 rounded border-ink/20" defaultChecked />
        <span>
          <span className="font-medium text-ink">Send me product updates.</span>
          <span className="block text-xs">Occasional, design-led announcements. Unsubscribe anytime.</span>
        </span>
      </label>

      <div className="flex flex-col gap-3 border-t border-ink/8 pt-6">
        <SubmitButton />
        <p className="text-xs text-ink-subtle">
          By placing this order you agree to our license terms. Demo store — no real charges occur.
        </p>
      </div>
    </form>
  );
}
