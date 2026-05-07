import { db } from "./db";
import type { Product, ProductStatus } from "./types";

export function listProducts(opts: { onlyPublished?: boolean; category?: string } = {}): Product[] {
  const where: string[] = [];
  const params: Record<string, unknown> = {};
  if (opts.onlyPublished) {
    where.push("status = 'published'");
  }
  if (opts.category) {
    where.push("category = @category");
    params.category = opts.category;
  }
  const sql = `SELECT * FROM products ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY featured DESC, created_at DESC`;
  return db.prepare(sql).all(params) as Product[];
}

export function listFeatured(limit = 4): Product[] {
  return db
    .prepare("SELECT * FROM products WHERE status = 'published' AND featured = 1 ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Product[];
}

export function listCategories(): string[] {
  const rows = db
    .prepare("SELECT DISTINCT category FROM products WHERE status = 'published' ORDER BY category")
    .all() as { category: string }[];
  return rows.map((r) => r.category);
}

export function getProductBySlug(slug: string): Product | null {
  return (db.prepare("SELECT * FROM products WHERE slug = ?").get(slug) as Product) ?? null;
}

export function getProductById(id: number): Product | null {
  return (db.prepare("SELECT * FROM products WHERE id = ?").get(id) as Product) ?? null;
}

export function getProductsByIds(ids: number[]): Product[] {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`).all(...ids) as Product[];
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

export function createProduct(input: ProductInput): number {
  const result = db
    .prepare(
      `INSERT INTO products (slug, title, tagline, description, price_cents, category, image_url, file_url, featured, status)
       VALUES (@slug, @title, @tagline, @description, @priceCents, @category, @imageUrl, @fileUrl, @featured, @status)`
    )
    .run({
      ...input,
      featured: input.featured ? 1 : 0,
    });
  return Number(result.lastInsertRowid);
}

export function updateProduct(id: number, input: ProductInput): void {
  db.prepare(
    `UPDATE products SET
       slug = @slug,
       title = @title,
       tagline = @tagline,
       description = @description,
       price_cents = @priceCents,
       category = @category,
       image_url = @imageUrl,
       file_url = @fileUrl,
       featured = @featured,
       status = @status
     WHERE id = @id`
  ).run({
    id,
    ...input,
    featured: input.featured ? 1 : 0,
  });
}

export function deleteProduct(id: number): void {
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
}

export function countProducts(): number {
  const row = db.prepare("SELECT COUNT(*) as n FROM products").get() as { n: number };
  return row.n;
}
