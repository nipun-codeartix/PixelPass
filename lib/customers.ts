import { query } from "./db";
import type { Customer } from "./types";

export async function upsertCustomer(input: {
  email: string;
  name: string;
  country: string | null;
  newsletter: boolean;
}): Promise<Customer> {
  const result = await query<Customer>(
    `INSERT INTO customers (email, name, country, newsletter)
       VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       country = EXCLUDED.country,
       newsletter = EXCLUDED.newsletter
     RETURNING *`,
    [input.email, input.name, input.country, input.newsletter ? 1 : 0]
  );
  return result.rows[0];
}

export async function listCustomers(): Promise<Customer[]> {
  const result = await query<Customer>("SELECT * FROM customers ORDER BY created_at DESC");
  return result.rows;
}

export async function countCustomers(): Promise<number> {
  const result = await query<{ n: number }>("SELECT COUNT(*)::int as n FROM customers");
  return result.rows[0].n;
}

export async function countNewsletterSubscribers(): Promise<number> {
  const result = await query<{ n: number }>(
    "SELECT COUNT(*)::int as n FROM customers WHERE newsletter = 1"
  );
  return result.rows[0].n;
}
