import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getProductById } from "@/lib/products";
import { ProductForm } from "@/components/admin/product-form";
import { updateProductAction } from "../../../../actions/admin-actions";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const id = Number(params.id);
  if (!Number.isFinite(id) || id <= 0) notFound();
  const product = await getProductById(id);
  if (!product) notFound();

  const action = updateProductAction.bind(null, product.id);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/products" className="text-sm text-ink-muted hover:text-ink">
          ← Products
        </Link>
        <p className="eyebrow mt-4">Edit</p>
        <h1 className="display-h2 mt-3">{product.title}</h1>
      </div>

      <div className="card p-6 md:p-10">
        <ProductForm action={action} initial={product} submitLabel="Save changes" />
      </div>
    </div>
  );
}
