export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatDate(ms: number): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(ms));
}

export function formatDateShort(ms: number): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(ms));
}

export function generateReference(): string {
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PXL-${t}-${r}`;
}

const CUSTOMER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCustomerNumber(): string {
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += CUSTOMER_ALPHABET[Math.floor(Math.random() * CUSTOMER_ALPHABET.length)];
  }
  return `PX-${out}`;
}

export function formatDateOnly(ms: number): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(ms));
}

export function toDateInputValue(ms: number | null): string {
  if (ms == null) return "";
  const d = new Date(ms);
  const yyyy = d.getUTCFullYear().toString().padStart(4, "0");
  const mm = (d.getUTCMonth() + 1).toString().padStart(2, "0");
  const dd = d.getUTCDate().toString().padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
