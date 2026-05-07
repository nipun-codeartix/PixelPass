import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { ProductForm } from "@/components/admin/product-form";
import { createProductAction } from "../../../actions/admin-actions";

export default async function NewProductPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/products" className="text-sm text-ink-muted hover:text-ink">
          ← Products
        </Link>
        <p className="eyebrow mt-4">Catalog</p>
        <h1 className="display-h2 mt-3">Add a new product</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Cover image, tagline and description are what shoppers see first — make them count.
        </p>
      </div>

      <div className="card p-6 md:p-10">
        <ProductForm action={createProductAction} submitLabel="Publish product" />
      </div>
    </div>
  );
}
