"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  clearSessionCookie,
  endSession,
  getAdminByEmail,
  setSessionCookie,
  startSession,
  verifyPassword,
} from "@/lib/auth";
import { cookies } from "next/headers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
  type ProductInput,
} from "@/lib/products";
import { updateCustomer } from "@/lib/customers";
import { setOrderWarranty } from "@/lib/orders";

const LoginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(200),
});

export type LoginState = {
  error?: string;
};

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }
  const admin = await getAdminByEmail(parsed.data.email);
  if (!admin) {
    return { error: "Invalid credentials." };
  }
  const ok = await verifyPassword(parsed.data.password, admin.password_hash);
  if (!ok) {
    return { error: "Invalid credentials." };
  }
  const token = await startSession(admin.id);
  await setSessionCookie(token);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const store = cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (token) await endSession(token);
  await clearSessionCookie();
  redirect("/admin/login");
}

const ProductSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/i, "Slug may only contain letters, numbers and dashes"),
  title: z.string().trim().min(2).max(140),
  tagline: z.string().trim().min(2).max(220),
  description: z.string().trim().min(2).max(4000),
  price: z.coerce.number().min(0).max(10000),
  category: z.string().trim().min(2).max(60),
  imageUrl: z.string().trim().url().max(500),
  fileUrl: z.string().trim().min(1).max(500),
  featured: z.string().optional().nullable(),
  status: z.enum(["published", "draft"]),
});

export type ProductFormState = {
  errors?: Record<string, string>;
  message?: string;
};

function parseProductForm(formData: FormData): { ok: true; data: ProductInput } | { ok: false; errors: Record<string, string> } {
  const parsed = ProductSchema.safeParse({
    slug: formData.get("slug"),
    title: formData.get("title"),
    tagline: formData.get("tagline"),
    description: formData.get("description"),
    price: formData.get("price"),
    category: formData.get("category"),
    imageUrl: formData.get("imageUrl"),
    fileUrl: formData.get("fileUrl"),
    featured: formData.get("featured"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { ok: false, errors };
  }
  return {
    ok: true,
    data: {
      slug: parsed.data.slug.toLowerCase(),
      title: parsed.data.title,
      tagline: parsed.data.tagline,
      description: parsed.data.description,
      priceCents: Math.round(parsed.data.price * 100),
      category: parsed.data.category,
      imageUrl: parsed.data.imageUrl,
      fileUrl: parsed.data.fileUrl,
      featured: parsed.data.featured === "on" || parsed.data.featured === "true",
      status: parsed.data.status,
    },
  };
}

function isUniqueViolation(msg: string): boolean {
  return msg.includes("UNIQUE") || msg.includes("duplicate key");
}

export async function createProductAction(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const parsed = parseProductForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await createProduct(parsed.data);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not create product";
    return { message: isUniqueViolation(msg) ? "Slug is already in use." : msg };
  }
  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products");
}

export async function updateProductAction(
  id: number,
  _prev: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const parsed = parseProductForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await updateProduct(id, parsed.data);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not update product";
    return { message: isUniqueViolation(msg) ? "Slug is already in use." : msg };
  }
  revalidatePath("/admin/products");
  revalidatePath(`/products/${parsed.data.slug}`);
  revalidatePath("/products");
  redirect("/admin/products");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id) || id <= 0) return;
  await deleteProduct(id);
  revalidatePath("/admin/products");
  revalidatePath("/products");
}

const CustomerSchema = z.object({
  email: z.string().trim().email().max(180),
  name: z.string().trim().min(1).max(140),
  country: z.string().trim().max(80).optional(),
  newsletter: z.string().optional().nullable(),
});

export type CustomerFormState = {
  errors?: Record<string, string>;
  message?: string;
  success?: boolean;
};

export async function updateCustomerAction(
  id: number,
  _prev: CustomerFormState,
  formData: FormData
): Promise<CustomerFormState> {
  const parsed = CustomerSchema.safeParse({
    email: formData.get("email"),
    name: formData.get("name"),
    country: formData.get("country") ?? "",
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
  try {
    await updateCustomer(id, {
      email: parsed.data.email,
      name: parsed.data.name,
      country: parsed.data.country ? parsed.data.country : null,
      newsletter: parsed.data.newsletter === "on" || parsed.data.newsletter === "true",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not update customer";
    return { message: isUniqueViolation(msg) ? "Email is already used by another customer." : msg };
  }
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${id}`);
  return { success: true, message: "Customer updated." };
}

function parseDateInputToTimestamp(value: string | null): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = /^\d{4}-\d{2}-\d{2}$/.exec(trimmed);
  if (!match) return null;
  const date = new Date(`${trimmed}T23:59:59.999Z`);
  const ms = date.getTime();
  return Number.isFinite(ms) ? ms : null;
}

export async function setOrderWarrantyAction(formData: FormData): Promise<void> {
  const orderId = Number(formData.get("orderId"));
  const customerId = Number(formData.get("customerId"));
  if (!Number.isFinite(orderId) || orderId <= 0) return;
  const raw = formData.get("warrantyUntil");
  const warrantyUntil = parseDateInputToTimestamp(typeof raw === "string" ? raw : null);
  await setOrderWarranty(orderId, warrantyUntil);
  if (Number.isFinite(customerId) && customerId > 0) {
    revalidatePath(`/admin/customers/${customerId}`);
  }
  revalidatePath("/admin/orders");
}

export async function clearOrderWarrantyAction(formData: FormData): Promise<void> {
  const orderId = Number(formData.get("orderId"));
  const customerId = Number(formData.get("customerId"));
  if (!Number.isFinite(orderId) || orderId <= 0) return;
  await setOrderWarranty(orderId, null);
  if (Number.isFinite(customerId) && customerId > 0) {
    revalidatePath(`/admin/customers/${customerId}`);
  }
  revalidatePath("/admin/orders");
}
