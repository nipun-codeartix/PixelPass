import { db } from "./db";
import type { Customer, Order, OrderItem, Product } from "./types";
import { generateReference } from "./format";

export type CreateOrderInput = {
  customerId: number;
  items: Array<{ product: Product; quantity: number }>;
  notes?: string | null;
};

export function createOrder(input: CreateOrderInput): Order {
  const totalCents = input.items.reduce((sum, l) => sum + l.product.price_cents * l.quantity, 0);
  const reference = generateReference();
  const tx = db.transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO orders (reference, customer_id, total_cents, status, notes)
         VALUES (@reference, @customerId, @totalCents, 'paid', @notes)`
      )
      .run({
        reference,
        customerId: input.customerId,
        totalCents,
        notes: input.notes ?? null,
      });
    const orderId = Number(result.lastInsertRowid);
    const itemStmt = db.prepare(
      `INSERT INTO order_items (order_id, product_id, title_snapshot, price_cents, quantity)
       VALUES (?, ?, ?, ?, ?)`
    );
    for (const line of input.items) {
      itemStmt.run(orderId, line.product.id, line.product.title, line.product.price_cents, line.quantity);
    }
    return orderId;
  });
  const orderId = tx();
  return db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Order;
}

export type OrderRow = Order & {
  customer_name: string;
  customer_email: string;
  item_count: number;
};

export function listOrders(): OrderRow[] {
  return db
    .prepare(
      `SELECT o.*, c.name as customer_name, c.email as customer_email,
              (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id) as item_count
         FROM orders o
         JOIN customers c ON c.id = o.customer_id
        ORDER BY o.created_at DESC`
    )
    .all() as OrderRow[];
}

export function getOrderById(id: number): (Order & { customer: Customer; items: OrderItem[] }) | null {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Order | undefined;
  if (!order) return null;
  const customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(order.customer_id) as Customer;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id) as OrderItem[];
  return { ...order, customer, items };
}

export function getOrderByReference(reference: string): (Order & { customer: Customer; items: OrderItem[] }) | null {
  const order = db.prepare("SELECT * FROM orders WHERE reference = ?").get(reference) as Order | undefined;
  if (!order) return null;
  return getOrderById(order.id);
}

export function countOrders(): number {
  const row = db.prepare("SELECT COUNT(*) as n FROM orders").get() as { n: number };
  return row.n;
}

export function totalRevenueCents(): number {
  const row = db.prepare("SELECT COALESCE(SUM(total_cents), 0) as t FROM orders").get() as { t: number };
  return row.t;
}

export function recentOrders(limit = 5): OrderRow[] {
  return db
    .prepare(
      `SELECT o.*, c.name as customer_name, c.email as customer_email,
              (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id) as item_count
         FROM orders o
         JOIN customers c ON c.id = o.customer_id
        ORDER BY o.created_at DESC
        LIMIT ?`
    )
    .all(limit) as OrderRow[];
}
