import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function AdminLoginPage() {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-6">
      <div className="w-full max-w-md">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-cream-50">
              <span className="font-display text-lg leading-none">O</span>
            </div>
            <span className="font-display text-2xl tracking-tight">Olemark</span>
          </Link>
          <p className="eyebrow mt-6">Admin</p>
          <h1 className="display-h2 mt-2">Welcome back.</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Sign in to manage products, orders and customers.
          </p>
        </div>
        <div className="card mt-10 p-8">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-ink-subtle">
          Default seed credentials: <span className="font-mono">admin@olemark.test</span> /{" "}
          <span className="font-mono">olemark123</span>
        </p>
      </div>
    </div>
  );
}
