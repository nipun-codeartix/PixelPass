"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Save } from "lucide-react";
import type { Product } from "@/lib/types";
import type { ProductFormState } from "@/app/actions/admin-actions";

const initial: ProductFormState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      <Save className="h-4 w-4" />
      {pending ? "Saving…" : label}
    </button>
  );
}

type Props = {
  action: (prev: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  initial?: Product | null;
  submitLabel: string;
};

export function ProductForm({ action, initial: defaults, submitLabel }: Props) {
  const [state, formAction] = useFormState(action, initial);
  const errs = state.errors ?? {};
  const priceDefault = defaults ? (defaults.price_cents / 100).toFixed(2) : "";
  return (
    <form action={formAction} className="space-y-6">
      {state.message ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {state.message}
        </div>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" required className="input" defaultValue={defaults?.title ?? ""} />
          {errs.title ? <p className="text-xs text-red-600">{errs.title}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="slug">Slug</label>
          <input id="slug" name="slug" required className="input" placeholder="figma-portfolio-kit" defaultValue={defaults?.slug ?? ""} />
          {errs.slug ? <p className="text-xs text-red-600">{errs.slug}</p> : null}
        </div>
      </div>

      <div className="space-y-2">
        <label className="label" htmlFor="tagline">Tagline</label>
        <input id="tagline" name="tagline" required className="input" defaultValue={defaults?.tagline ?? ""} />
        {errs.tagline ? <p className="text-xs text-red-600">{errs.tagline}</p> : null}
      </div>

      <div className="space-y-2">
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" required rows={6} className="input resize-y" defaultValue={defaults?.description ?? ""} />
        {errs.description ? <p className="text-xs text-red-600">{errs.description}</p> : null}
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="space-y-2">
          <label className="label" htmlFor="price">Price (USD)</label>
          <input id="price" name="price" type="number" step="0.01" min="0" required className="input" defaultValue={priceDefault} />
          {errs.price ? <p className="text-xs text-red-600">{errs.price}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="category">Category</label>
          <input id="category" name="category" required className="input" placeholder="Templates" defaultValue={defaults?.category ?? ""} />
          {errs.category ? <p className="text-xs text-red-600">{errs.category}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={defaults?.status ?? "published"} className="input">
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label className="label" htmlFor="imageUrl">Cover image URL</label>
          <input id="imageUrl" name="imageUrl" required className="input" placeholder="https://images.unsplash.com/..." defaultValue={defaults?.image_url ?? ""} />
          {errs.imageUrl ? <p className="text-xs text-red-600">{errs.imageUrl}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="label" htmlFor="fileUrl">Download URL or file path</label>
          <input id="fileUrl" name="fileUrl" required className="input" placeholder="/downloads/portfolio-kit.zip" defaultValue={defaults?.file_url ?? ""} />
          {errs.fileUrl ? <p className="text-xs text-red-600">{errs.fileUrl}</p> : null}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-ink/8 bg-cream-100 px-4 py-3 text-sm">
        <input type="checkbox" name="featured" value="on" defaultChecked={defaults?.featured === 1} className="h-4 w-4 rounded border-ink/20" />
        <span className="text-ink">Feature on the homepage</span>
      </label>

      <div className="flex justify-end gap-2 border-t border-ink/8 pt-6">
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
