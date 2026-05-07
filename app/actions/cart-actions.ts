"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addToCart, removeFromCart, updateCartItem } from "@/lib/cart";

export async function addToCartAction(formData: FormData): Promise<void> {
  const productId = Number(formData.get("productId"));
  const quantity = Number(formData.get("quantity") ?? 1) || 1;
  if (!Number.isFinite(productId) || productId <= 0) return;
  addToCart(productId, quantity);
  const redirectTo = String(formData.get("redirectTo") ?? "/cart");
  revalidatePath("/cart");
  redirect(redirectTo);
}

export async function updateCartItemAction(formData: FormData): Promise<void> {
  const productId = Number(formData.get("productId"));
  const quantity = Number(formData.get("quantity"));
  if (!Number.isFinite(productId) || productId <= 0) return;
  updateCartItem(productId, Number.isFinite(quantity) ? quantity : 0);
  revalidatePath("/cart");
}

export async function removeFromCartAction(formData: FormData): Promise<void> {
  const productId = Number(formData.get("productId"));
  if (!Number.isFinite(productId) || productId <= 0) return;
  removeFromCart(productId);
  revalidatePath("/cart");
}
