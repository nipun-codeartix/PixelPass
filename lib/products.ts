import { query } from "./db";
import type { Product, ProductStatus } from "./types";

export async function listProducts(
  opts: { onlyPublished?: boolean; category?: string } = {}
): Promise<Product[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.onlyPublished) {
    where.push("status = 'published'");
  }
  if (opts.category) {
    params.push(opts.category);
    where.push(`category = $${params.length}`);
  }
  const sql = `SELECT * FROM products ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY featured DESC, created_at DESC`;
  const result = await query<Product>(sql, params);
  return result.rows;
}

export async function listFeatured(limit = 4): Promise<Product[]> {
  const result = await query<Product>(
    "SELECT * FROM products WHERE status = 'published' AND featured = 1 ORDER BY created_at DESC LIMIT $1",
    [limit]
  );
  return result.rows;
}

export async function listCategories(): Promise<string[]> {
  const result = await query<{ category: string }>(
    "SELECT DISTINCT category FROM products WHERE status = 'published' ORDER BY category"
  );
  return result.rows.map((r) => r.category);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const result = await query<Product>("SELECT * FROM products WHERE slug = $1", [slug]);
  return result.rows[0] ?? null;
}

export async function getProductById(id: number): Promise<Product | null> {
  const result = await query<Product>("SELECT * FROM products WHERE id = $1", [id]);
  return result.rows[0] ?? null;
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const result = await query<Product>("SELECT * FROM products WHERE id = ANY($1::int[])", [ids]);
  return result.rows;
}

export type ProductInput = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  priceCents: number;
  category: string;
  imageUrl: string;
  fileUrl: string;
  featured: boolean;
  status: ProductStatus;
};

export async function createProduct(input: ProductInput): Promise<number> {
  const result = await query<{ id: number }>(
    `INSERT INTO products (slug, title, tagline, description, price_cents, category, image_url, file_url, featured, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id`,
    [
      input.slug,
      input.title,
      input.tagline,
      input.description,
      input.priceCents,
      input.category,
      input.imageUrl,
      input.fileUrl,
      input.featured ? 1 : 0,
      input.status,
    ]
  );
  return result.rows[0].id;
}

export async function updateProduct(id: number, input: ProductInput): Promise<void> {
  await query(
    `UPDATE products SET
       slug = $1,
       title = $2,
       tagline = $3,
       description = $4,
       price_cents = $5,
       category = $6,
       image_url = $7,
       file_url = $8,
       featured = $9,
       status = $10
     WHERE id = $11`,
    [
      input.slug,
      input.title,
      input.tagline,
      input.description,
      input.priceCents,
      input.category,
      input.imageUrl,
      input.fileUrl,
      input.featured ? 1 : 0,
      input.status,
      id,
    ]
  );
}

export async function deleteProduct(id: number): Promise<void> {
  await query("DELETE FROM products WHERE id = $1", [id]);
}

export async function countProducts(): Promise<number> {
  const result = await query<{ n: number }>("SELECT COUNT(*)::int as n FROM products");
  return result.rows[0].n;
}
