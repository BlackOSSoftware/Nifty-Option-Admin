"use client";

import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ADMIN_AUTH_KEY } from "@/components/admin-shell";
import { Button, Card, Field, Input } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // Mock auth — UI only. Any credentials work for now.
    setTimeout(() => {
      localStorage.setItem(ADMIN_AUTH_KEY, "1");
      router.push("/dashboard");
    }, 500);
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-info/10 blur-[100px]" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-primary/10 blur-[100px]" />
      </div>

      <div className="relative w-full max-w-sm animate-scale-in">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-[#6d28d9] text-primary-foreground shadow-[0_16px_40px_-10px_var(--primary)]">
            <ShieldCheck className="size-7" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold tracking-tight">Option Admin</h1>
          <p className="mt-1.5 text-sm text-muted">Sign in to the admin console</p>
        </div>

        <Card className="p-6 shadow-2xl shadow-black/20">
          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Email">
              <Input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@option.app"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>

            {error && (
              <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-[11px] text-muted/70">
          Demo mode — any credentials will sign you in.
        </p>
      </div>
    </div>
  );
}
