import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function AdminLoginPage() {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center px-5 sm:px-6">
      <div className="w-full max-w-md">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="brand-mark h-10 w-10">
              <span className="font-display text-xl font-extrabold leading-none">P</span>
            </span>
            <span className="leading-none">
              <span className="brand-text text-2xl">Pixel</span>
              <span className="brand-text-suffix text-2xl">PASS</span>
            </span>
          </Link>
          <p className="eyebrow mt-6">Admin</p>
          <h1 className="display-h2 mt-2">Welcome back.</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Sign in to manage products, orders and customers.
          </p>
        </div>
        <div className="glass mt-10 p-8">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-ink-subtle">
          Default seed credentials: <span className="font-mono">admin@pixelpass.test</span> /{" "}
          <span className="font-mono">pixelpass123</span>
        </p>
      </div>
    </div>
  );
}
