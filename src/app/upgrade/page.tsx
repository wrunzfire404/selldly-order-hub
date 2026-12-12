import Link from "next/link";
import { ArrowLeft, Check, Mail } from "lucide-react";

export default function UpgradePage() {
  const contactHref =
    "mailto:hello@selldly.com?subject=Upgrade%20Selldly%20Order%20Hub";

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-slate-900">
            Selldly<span className="text-[#16a34a]">.</span>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#16a34a]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-12 sm:py-16 flex-1">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block rounded-full bg-green-50 border border-green-200 px-3.5 py-1 text-xs font-semibold text-[#16a34a]">
            Launching price $9 for first 50 users
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Upgrade your Selldly Order Hub plan
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Free plan includes 1 order link and up to 10 orders/month. Upgrade for unlimited orders and products.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Free Tier */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 flex flex-col justify-between shadow-xs">
            <div>
              <span className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Free
              </span>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-slate-900">$0</span>
                <span className="text-sm text-slate-500">/month</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                1 order link, maximum 10 orders per month.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-700 border-t border-slate-100 pt-5">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                  1 public order link
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                  Up to 10 orders/month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                  Auto stock drop &amp; tracking
                </li>
              </ul>
            </div>

            <Link
              href="/signup"
              className="mt-7 block w-full rounded-lg border border-slate-300 bg-white py-3 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Current / Free tier
            </Link>
          </div>

          {/* Monthly Plan */}
          <div className="rounded-2xl border-2 border-[#16a34a] bg-white overflow-hidden flex flex-col justify-between shadow-lg shadow-slate-200/70">
            <div>
              <div className="bg-[#16a34a] px-7 py-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold uppercase tracking-wider">
                    Monthly
                  </span>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">
                    First 50 users
                  </span>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-base text-green-100 line-through">
                    $15/month
                  </span>
                  <span className="text-4xl font-extrabold">$9</span>
                  <span className="text-sm text-green-100">/month</span>
                </div>
              </div>

              <div className="p-7">
                <p className="text-sm text-slate-600">
                  Launching price $9 for first 50 users (normal price $15/month).
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                    1 public order link
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                    Unlimited products &amp; orders
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                    Auto stock drop &amp; Customer CRM
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                    Profit per order, PDF invoice &amp; tracking
                  </li>
                </ul>
              </div>
            </div>

            <div className="px-7 pb-7">
              <a
                href={contactHref}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#16a34a] py-3 text-sm font-semibold text-white hover:bg-[#15803d]"
              >
                <Mail className="h-4 w-4" />
                Contact to upgrade
              </a>
            </div>
          </div>

          {/* Lifetime Plan */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Lifetime
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  One-time
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-slate-900">$79</span>
                <span className="text-sm text-slate-500">lifetime</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Pay once and keep Order Hub forever with no monthly bill.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-700 border-t border-slate-100 pt-5">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                  Everything in Monthly
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                  No recurring subscription
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                  All Order Hub v1 updates included
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                  Priority seller onboarding
                </li>
              </ul>
            </div>

            <a
              href={contactHref}
              className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              <Mail className="h-4 w-4" />
              Contact to upgrade
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
