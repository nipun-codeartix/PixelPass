export type ProductStatus = "published" | "draft";

export type Product = {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  price_cents: number;
  category: string;
  image_url: string;
  file_url: string;
  featured: number;
  status: ProductStatus;
  created_at: number;
};

export type Customer = {
  id: number;
  customer_number: string;
  email: string;
  name: string;
  country: string | null;
  newsletter: number;
  created_at: number;
};

export type Order = {
  id: number;
  reference: string;
  customer_id: number;
  total_cents: number;
  status: string;
  notes: string | null;
  warranty_until: number | null;
  created_at: number;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number;
  title_snapshot: string;
  price_cents: number;
  quantity: number;
};

export type AdminUser = {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: number;
};

export type AdminSession = {
  token: string;
  admin_id: number;
  created_at: number;
  expires_at: number;
};

export type CartItem = {
  productId: number;
  quantity: number;
};

export type CartLine = CartItem & {
  product: Product;
  subtotalCents: number;
};
