"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isDevEnvironment, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();
  const isDev = isDevEnvironment();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (!configured) {
      setError(
        isDev
          ? "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
          : "Sign-in service is temporarily unavailable. Please try again shortly or explore the live demo."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(
          signInError.message.toLowerCase().includes("invalid login")
            ? "Incorrect email or password. Please try again."
            : signInError.message
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2.5 font-bold text-xl text-slate-900 mb-8">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#16a34a] text-white text-sm font-bold shadow-sm">
            S
          </span>
          <span>Selldly Order Hub</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 shadow-lg shadow-slate-200/60">
          <h1 className="text-2xl font-bold text-slate-900">Seller login</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in to view orders and manage your products.
          </p>

          {!configured && isDev && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Development notice: add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code className="font-mono">.env.local</code>.
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#16a34a] py-3 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Signing in..." : "Log in"}
            </button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm text-slate-600">
            <p>
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-semibold text-[#16a34a] hover:underline">
                Start free
              </Link>
            </p>
            <p className="text-xs text-slate-500">
              Want to preview first?{" "}
              <Link href="/demo" className="font-semibold text-[#16a34a] hover:underline">
                Try demo dashboard
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
