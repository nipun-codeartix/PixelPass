import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/sidebar";
import { logoutAction } from "../actions/admin-actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return <div className="min-h-screen bg-cream-50">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <div className="grid min-h-screen md:grid-cols-[256px_1fr]">
        <AdminSidebar adminName={admin.name} adminEmail={admin.email} />
        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-ink/8 bg-cream-50/85 px-6 backdrop-blur md:px-10">
            <div className="flex items-center gap-3 text-sm">
              <Link href="/" className="text-ink-muted hover:text-ink">
                ← Back to site
              </Link>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden text-ink-muted md:inline">
                Signed in as <span className="text-ink">{admin.name}</span>
              </span>
              <form action={logoutAction}>
                <button className="btn-ghost" type="submit">
                  Sign out
                </button>
              </form>
            </div>
          </header>
          <div className="flex-1 px-6 py-10 md:px-10 md:py-12">{children}</div>
        </div>
      </div>
    </div>
  );
}
