"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clearCart, getCartLines } from "@/lib/cart";
import { upsertCustomer } from "@/lib/customers";
import { createOrder } from "@/lib/orders";

const CheckoutSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Enter a valid email").max(180),
  country: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  newsletter: z.string().optional().nullable(),
});

export type CheckoutFormState = {
  errors?: Record<string, string>;
  message?: string;
};

export async function placeOrderAction(
  _prev: CheckoutFormState,
  formData: FormData
): Promise<CheckoutFormState> {
  const parsed = CheckoutSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    country: formData.get("country"),
    notes: formData.get("notes"),
    newsletter: formData.get("newsletter"),
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { errors };
  }

  const { lines } = await getCartLines();
  if (lines.length === 0) {
    return { message: "Your cart is empty." };
  }

  const customer = await upsertCustomer({
    email: parsed.data.email.toLowerCase(),
    name: parsed.data.name,
    country: parsed.data.country?.trim() ? parsed.data.country.trim() : null,
    newsletter: parsed.data.newsletter === "on" || parsed.data.newsletter === "true",
  });

  const order = await createOrder({
    customerId: customer.id,
    items: lines.map((l) => ({ product: l.product, quantity: l.quantity })),
    notes: parsed.data.notes?.trim() ? parsed.data.notes.trim() : null,
  });

  clearCart();
  redirect(`/checkout/success?ref=${order.reference}`);
}
