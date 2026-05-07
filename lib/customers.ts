import { db } from "./db";
import type { Customer } from "./types";

export function upsertCustomer(input: {
  email: string;
  name: string;
  country: string | null;
  newsletter: boolean;
}): Customer {
  const existing = db.prepare("SELECT * FROM customers WHERE email = ?").get(input.email) as Customer | undefined;
  if (existing) {
    db.prepare(
      `UPDATE customers SET name = @name, country = @country, newsletter = @newsletter WHERE id = @id`
    ).run({
      id: existing.id,
      name: input.name,
      country: input.country,
      newsletter: input.newsletter ? 1 : 0,
    });
    return db.prepare("SELECT * FROM customers WHERE id = ?").get(existing.id) as Customer;
  }
  const result = db
    .prepare(
      `INSERT INTO customers (email, name, country, newsletter)
       VALUES (@email, @name, @country, @newsletter)`
    )
    .run({
      email: input.email,
      name: input.name,
      country: input.country,
      newsletter: input.newsletter ? 1 : 0,
    });
  return db.prepare("SELECT * FROM customers WHERE id = ?").get(Number(result.lastInsertRowid)) as Customer;
}

export function listCustomers(): Customer[] {
  return db.prepare("SELECT * FROM customers ORDER BY created_at DESC").all() as Customer[];
}

export function countCustomers(): number {
  const row = db.prepare("SELECT COUNT(*) as n FROM customers").get() as { n: number };
  return row.n;
}

export function countNewsletterSubscribers(): number {
  const row = db.prepare("SELECT COUNT(*) as n FROM customers WHERE newsletter = 1").get() as { n: number };
  return row.n;
}
