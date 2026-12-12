"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isDevEnvironment, isSupabaseConfigured } from "@/lib/supabase/client";
import { slugifyStoreName } from "@/lib/format";

export default function SignupPage() {
  const router = useRouter();
  const [storeName, setStoreName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();
  const isDev = isDevEnvironment();

  function handleStoreNameChange(value: string) {
    setStoreName(value);
    if (!slugEdited) {
      setSlug(slugifyStoreName(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlugEdited(true);
    setSlug(slugifyStoreName(value));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setInfo(null);

    if (!configured) {
      setError(
        isDev
          ? "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
          : "Signup service is temporarily unavailable. Please try again shortly or explore the live demo."
      );
      return;
    }

    const cleanSlug = slugifyStoreName(slug || storeName);
    if (!cleanSlug || cleanSlug.length < 2) {
      setError("Please enter a valid store link slug (at least 2 characters).");
      return;
    }
    if (cleanSlug === "demo") {
      setError('The slug "/order/demo" is reserved for the live demo. Please choose another slug.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      const { data: existingSeller } = await supabase
        .from("sellers")
        .select("id")
        .eq("slug", cleanSlug)
        .maybeSingle();

      if (existingSeller) {
        setError(`The order link "/order/${cleanSlug}" is already taken. Try another slug.`);
        setLoading(false);
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            store_name: storeName.trim(),
            slug: cleanSlug,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.user && data.session) {
        const { error: sellerError } = await supabase.from("sellers").insert({
          id: data.user.id,
          email: email.trim(),
          slug: cleanSlug,
          store_name: storeName.trim(),
          plan: "free",
        });

        if (sellerError && sellerError.code !== "23505") {
          setError("Could not finish creating your store profile. Please try logging in.");
          return;
        }

        router.push("/dashboard");
        router.refresh();
      } else {
        setInfo(
          "Account created! Please check your email to confirm your address, then log in."
        );
      }
    } catch {
      setError("Network error while creating your account. Please try again.");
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
          <h1 className="text-2xl font-bold text-slate-900">Create your order link</h1>
          <p className="mt-1 text-sm text-slate-600">
            Free plan includes 1 order link and up to 10 orders/month. Upgrade anytime for $9/month or $79 lifetime.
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

          {info && (
            <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="storeName" className="block text-sm font-medium text-slate-700 mb-1">
                Store name
              </label>
              <input
                id="storeName"
                type="text"
                required
                value={storeName}
                onChange={(e) => handleStoreNameChange(e.target.value)}
                placeholder="Fresh Bake Studio"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
            </div>

            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-slate-700 mb-1">
                Your order form link
              </label>
              <div className="flex items-center rounded-lg border border-slate-300 focus-within:border-[#16a34a] focus-within:ring-1 focus-within:ring-[#16a34a] overflow-hidden">
                <span className="bg-slate-50 px-3 py-2.5 text-xs sm:text-sm text-slate-500 border-r border-slate-300 select-none">
                  /order/
                </span>
                <input
                  id="slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="fresh-bake-studio"
                  className="w-full px-3 py-2.5 text-sm text-slate-900 focus:outline-none font-mono"
                />
              </div>
            </div>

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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#16a34a] py-3 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Creating account..." : "Start free"}
            </button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm text-slate-600">
            <p>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-[#16a34a] hover:underline">
                Log in
              </Link>
            </p>
            <p className="text-xs text-slate-500">
              Want to try first?{" "}
              <Link href="/order/demo" className="font-semibold text-[#16a34a] hover:underline">
                Try demo store
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
