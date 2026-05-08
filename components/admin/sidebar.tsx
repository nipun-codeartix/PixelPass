"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

export function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  return (
    <aside className="hidden border-r border-white/40 bg-white/55 backdrop-blur-xl md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/40 px-6">
        <span className="brand-mark">
          <span className="font-display text-base font-extrabold leading-none">P</span>
        </span>
        <div className="flex flex-col leading-tight">
          <span className="leading-none">
            <span className="brand-text text-base">Pixel</span>
            <span className="brand-text-suffix text-base">PASS</span>
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
            Admin
          </span>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3 py-6">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-ink text-cream-50 shadow-card" : "text-ink-muted hover:bg-white/70 hover:text-ink"}`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/40 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-sm font-semibold text-ink shadow-soft backdrop-blur">
          {adminName.charAt(0).toUpperCase()}
        </div>
        <p className="mt-3 truncate text-sm font-semibold">{adminName}</p>
        <p className="truncate text-xs text-ink-subtle">{adminEmail}</p>
      </div>
    </aside>
  );
}
