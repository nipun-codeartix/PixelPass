import { query, withTransaction } from "./db";
import type { Customer, Order, OrderItem, Product } from "./types";
import { generateReference } from "./format";

export type CreateOrderInput = {
  customerId: number;
  items: Array<{ product: Product; quantity: number }>;
  notes?: string | null;
};

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const totalCents = input.items.reduce(
    (sum, l) => sum + l.product.price_cents * l.quantity,
    0
  );
  const reference = generateReference();
  return withTransaction(async (client) => {
    const orderResult = await client.query<Order>(
      `INSERT INTO orders (reference, customer_id, total_cents, status, notes)
         VALUES ($1, $2, $3, 'paid', $4)
       RETURNING *`,
      [reference, input.customerId, totalCents, input.notes ?? null]
    );
    const order = orderResult.rows[0];
    for (const line of input.items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, title_snapshot, price_cents, quantity)
           VALUES ($1, $2, $3, $4, $5)`,
        [order.id, line.product.id, line.product.title, line.product.price_cents, line.quantity]
      );
    }
    return order;
  });
}

export type OrderRow = Order & {
  customer_name: string;
  customer_email: string;
  customer_number: string | null;
  item_count: number;
};

export async function listOrders(): Promise<OrderRow[]> {
  const result = await query<OrderRow>(
    `SELECT o.*, c.name as customer_name, c.email as customer_email, c.customer_number as customer_number,
            (SELECT COALESCE(SUM(quantity), 0)::int FROM order_items WHERE order_id = o.id) as item_count
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
      ORDER BY o.created_at DESC`
  );
  return result.rows;
}

export async function getOrderById(
  id: number
): Promise<(Order & { customer: Customer; items: OrderItem[] }) | null> {
  const orderResult = await query<Order>("SELECT * FROM orders WHERE id = $1", [id]);
  const order = orderResult.rows[0];
  if (!order) return null;
  const customerResult = await query<Customer>(
    "SELECT * FROM customers WHERE id = $1",
    [order.customer_id]
  );
  const itemsResult = await query<OrderItem>(
    "SELECT * FROM order_items WHERE order_id = $1",
    [order.id]
  );
  const customer = customerResult.rows[0];
  if (!customer) return null;
  return { ...order, customer, items: itemsResult.rows };
}

export async function getOrderByReference(
  reference: string
): Promise<(Order & { customer: Customer; items: OrderItem[] }) | null> {
  const orderResult = await query<Order>("SELECT * FROM orders WHERE reference = $1", [reference]);
  const order = orderResult.rows[0];
  if (!order) return null;
  return getOrderById(order.id);
}

export type CustomerOrderRow = Order & { item_count: number };

export async function listOrdersByCustomer(customerId: number): Promise<CustomerOrderRow[]> {
  const result = await query<CustomerOrderRow>(
    `SELECT o.*,
            (SELECT COALESCE(SUM(quantity), 0)::int FROM order_items WHERE order_id = o.id) as item_count
       FROM orders o
      WHERE o.customer_id = $1
      ORDER BY o.created_at DESC`,
    [customerId]
  );
  return result.rows;
}

export async function setOrderWarranty(
  orderId: number,
  warrantyUntil: number | null
): Promise<void> {
  await query("UPDATE orders SET warranty_until = $1 WHERE id = $2", [warrantyUntil, orderId]);
}

export async function countOrders(): Promise<number> {
  const result = await query<{ n: number }>("SELECT COUNT(*)::int as n FROM orders");
  return result.rows[0].n;
}

export async function totalRevenueCents(): Promise<number> {
  const result = await query<{ t: number }>(
    "SELECT COALESCE(SUM(total_cents), 0)::int as t FROM orders"
  );
  return result.rows[0].t;
}

export async function recentOrders(limit = 5): Promise<OrderRow[]> {
  const result = await query<OrderRow>(
    `SELECT o.*, c.name as customer_name, c.email as customer_email, c.customer_number as customer_number,
            (SELECT COALESCE(SUM(quantity), 0)::int FROM order_items WHERE order_id = o.id) as item_count
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
      ORDER BY o.created_at DESC
      LIMIT $1`,
    [limit]
  );
  return result.rows;
}
