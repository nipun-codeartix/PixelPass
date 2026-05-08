import { cookies } from "next/headers";
import { getProductsByIds } from "./products";
import type { CartItem, CartLine } from "./types";

export const CART_COOKIE = "om_cart";

function readCookieCart(): CartItem[] {
  const store = cookies();
  const raw = store.get(CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({
        productId: Number(item.productId),
        quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
      }))
      .filter((item) => Number.isFinite(item.productId) && item.productId > 0);
  } catch {
    return [];
  }
}

function writeCookieCart(items: CartItem[]): void {
  const store = cookies();
  if (items.length === 0) {
    store.delete(CART_COOKIE);
    return;
  }
  store.set(CART_COOKIE, JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function getCartItems(): CartItem[] {
  return readCookieCart();
}

export async function getCartLines(): Promise<{ lines: CartLine[]; subtotalCents: number }> {
  const items = readCookieCart();
  if (items.length === 0) return { lines: [], subtotalCents: 0 };
  const products = await getProductsByIds(items.map((i) => i.productId));
  const productMap = new Map(products.map((p) => [p.id, p]));
  const lines: CartLine[] = [];
  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) continue;
    lines.push({
      ...item,
      product,
      subtotalCents: product.price_cents * item.quantity,
    });
  }
  const subtotalCents = lines.reduce((s, l) => s + l.subtotalCents, 0);
  return { lines, subtotalCents };
}

export function addToCart(productId: number, quantity = 1): void {
  const items = readCookieCart();
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx >= 0) {
    items[idx].quantity = Math.min(99, items[idx].quantity + quantity);
  } else {
    items.push({ productId, quantity: Math.max(1, Math.min(99, quantity)) });
  }
  writeCookieCart(items);
}

export function updateCartItem(productId: number, quantity: number): void {
  const items = readCookieCart();
  if (quantity <= 0) {
    writeCookieCart(items.filter((i) => i.productId !== productId));
    return;
  }
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx >= 0) {
    items[idx].quantity = Math.min(99, quantity);
    writeCookieCart(items);
  }
}

export function removeFromCart(productId: number): void {
  const items = readCookieCart().filter((i) => i.productId !== productId);
  writeCookieCart(items);
}

export function clearCart(): void {
  writeCookieCart([]);
}

export function getCartCount(): number {
  return readCookieCart().reduce((sum, item) => sum + item.quantity, 0);
}
