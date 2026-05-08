import { query } from "./db";
import type { Customer } from "./types";
import { generateCustomerNumber } from "./format";

async function uniqueCustomerNumber(): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateCustomerNumber();
    const existing = await query<{ id: number }>(
      "SELECT id FROM customers WHERE customer_number = $1",
      [candidate]
    );
    if (existing.rows.length === 0) return candidate;
  }
  throw new Error("Could not allocate a unique customer number after several attempts");
}

export async function upsertCustomer(input: {
  email: string;
  name: string;
  country: string | null;
  newsletter: boolean;
}): Promise<Customer> {
  const customerNumber = await uniqueCustomerNumber();
  const result = await query<Customer>(
    `INSERT INTO customers (customer_number, email, name, country, newsletter)
       VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       country = EXCLUDED.country,
       newsletter = EXCLUDED.newsletter,
       customer_number = COALESCE(customers.customer_number, EXCLUDED.customer_number)
     RETURNING *`,
    [customerNumber, input.email, input.name, input.country, input.newsletter ? 1 : 0]
  );
  return result.rows[0];
}

export async function getCustomerById(id: number): Promise<Customer | null> {
  const result = await query<Customer>("SELECT * FROM customers WHERE id = $1", [id]);
  return result.rows[0] ?? null;
}

export async function updateCustomer(
  id: number,
  input: {
    email: string;
    name: string;
    country: string | null;
    newsletter: boolean;
  }
): Promise<Customer> {
  const result = await query<Customer>(
    `UPDATE customers SET
       email = $1,
       name = $2,
       country = $3,
       newsletter = $4
     WHERE id = $5
     RETURNING *`,
    [input.email, input.name, input.country, input.newsletter ? 1 : 0, id]
  );
  return result.rows[0];
}

export async function backfillCustomerNumbers(): Promise<number> {
  const missing = await query<{ id: number }>(
    "SELECT id FROM customers WHERE customer_number IS NULL"
  );
  for (const row of missing.rows) {
    const candidate = await uniqueCustomerNumber();
    await query("UPDATE customers SET customer_number = $1 WHERE id = $2", [candidate, row.id]);
  }
  return missing.rows.length;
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
