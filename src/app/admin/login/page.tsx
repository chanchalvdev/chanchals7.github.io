"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { ParticleField } from "@/components/latent/particle-field";
import { adminLogin, isAdminLoggedIn } from "@/lib/admin-auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    isAdminLoggedIn().then((ok) => { if (ok) router.replace("/admin"); });
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const ok = await adminLogin(email.trim(), password);
    if (ok) {
      router.push("/admin");
    } else {
      setError("Invalid email or password.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5">
      <ParticleField scene="ambient" density="ambient" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-display text-sm font-semibold tracking-[-0.01em] text-ink">
            chanchal<span className="text-break">.</span>verma
          </p>
          <h1 className="text-display mt-6 text-4xl text-ink">
            Admin <span className="serif-accent">access.</span>
          </h1>
          <p className="lbl mt-3 text-ink-faint">Writing &amp; site management</p>
        </div>

        <div className="tile p-8 shadow-float">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="lbl mb-2 block text-ink-faint">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@portfolio.com"
                  required
                  autoComplete="email"
                  className="h-11 w-full rounded-xl border border-border-control bg-surface-solid pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint transition focus:border-build focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="lbl mb-2 block text-ink-faint">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="h-11 w-full rounded-xl border border-border-control bg-surface-solid pl-10 pr-11 text-sm text-ink placeholder:text-ink-faint transition focus:border-build focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-coral/20 bg-coral/5 px-4 py-2.5 text-sm font-semibold text-coral">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-ink-faint">
          Portfolio admin · Supabase Auth
        </p>
      </div>
    </div>
  );
}
