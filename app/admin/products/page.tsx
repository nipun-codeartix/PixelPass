import Link from "next/link";
import { redirect } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { listProducts } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { deleteProductAction } from "../../actions/admin-actions";

export default async function AdminProductsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const products = await listProducts();

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="display-h2 mt-3">Products</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Manage everything you sell. Toggle drafts before they go live.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          New product
        </Link>
      </div>

      <div className="card overflow-hidden">
        {products.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-ink-muted">
            No products yet. Create your first one to get started.
          </div>
        ) : (
          <>
            <div className="table-head grid-cols-[2.4fr_1fr_0.8fr_0.8fr_0.8fr]">
              <span>Product</span>
              <span>Category</span>
              <span>Price</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>
            {products.map((p) => (
              <div key={p.id} className="table-row grid-cols-[2.4fr_1fr_0.8fr_0.8fr_0.8fr]">
                <span className="flex items-center gap-3">
                  <span className="block h-12 w-16 overflow-hidden rounded-lg bg-cream-100">
                    <img src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-ink">{p.title}</span>
                    <span className="text-xs text-ink-muted">/{p.slug}</span>
                  </span>
                </span>
                <span className="text-ink-muted">{p.category}</span>
                <span>{formatPrice(p.price_cents)}</span>
                <span>
                  {p.status === "published" ? (
                    <span className="badge-accent">Live</span>
                  ) : (
                    <span className="badge">Draft</span>
                  )}
                </span>
                <span className="flex items-center justify-end gap-1.5">
                  <Link href={`/admin/products/${p.id}/edit`} className="btn-ghost text-xs">
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <form action={deleteProductAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn-danger text-xs">
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </form>
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
