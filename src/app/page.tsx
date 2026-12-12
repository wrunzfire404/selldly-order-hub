import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  BellRing,
  Check,
  FileText,
  PackageCheck,
  TrendingUp,
  Users,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* SaasDesk-style Sticky Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-extrabold tracking-tight text-slate-900 transition-opacity hover:opacity-85"
          >
            Selldly<span className="text-[#16a34a]">.</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a
              href="#home"
              className="relative py-1 text-[#16a34a] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-[#16a34a] after:rounded-full"
            >
              Home
            </a>
            {[
              { href: "#features", label: "Features" },
              { href: "#pricing", label: "Pricing" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 hover:text-[#16a34a] transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#16a34a] after:rounded-full after:transition-all after:duration-200 hover:after:w-full"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/track"
              className="relative py-1 hover:text-[#16a34a] transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#16a34a] after:rounded-full after:transition-all after:duration-200 hover:after:w-full"
            >
              Track Order
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden sm:inline-block text-sm font-semibold text-slate-700 hover:text-[#16a34a] transition-colors px-3 py-2"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-md bg-[#16a34a] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#15803d] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 active:translate-y-0"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section (SaasDesk 2-Column Split + Background Patterns & Illustration) */}
        <section id="home" className="relative overflow-hidden bg-white py-16 sm:py-24">
          {/* Subtle SaaS background wave & dot-grid pattern */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-[560px] w-[560px] text-[#F4F6FA]"
            viewBox="0 0 600 600"
            fill="currentColor"
          >
            <path d="M466.5,79.5C531.6,134.8,569.1,223.8,553.9,303.7C538.7,383.6,470.8,454.4,391.4,492.9C312,531.4,221.1,537.6,144.8,497.4C68.5,457.2,6.8,370.6,2.3,281.3C-2.2,192,50.5,100,126.9,47.8C203.3,-4.4,303.4,-16.8,381.4,18.2C420.4,35.7,444.2,60.5,466.5,79.5Z" />
          </svg>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-14 left-6 h-28 w-28 text-rose-200/70"
            viewBox="0 0 120 120"
            fill="currentColor"
          >
            {[0, 24, 48, 72, 96].map((x) =>
              [0, 24, 48, 72, 96].map((y) => (
                <circle key={`${x}-${y}`} cx={x + 8} cy={y + 8} r="2.5" />
              ))
            )}
          </svg>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 right-10 h-32 w-32 text-green-200/70"
            viewBox="0 0 120 120"
            fill="currentColor"
          >
            {[0, 24, 48, 72, 96].map((x) =>
              [0, 24, 48, 72, 96].map((y) => (
                <circle key={`${x}-${y}`} cx={x + 8} cy={y + 8} r="2.5" />
              ))
            )}
          </svg>

          {/* Subtle decorative geometric shapes */}
          <div className="pointer-events-none absolute top-16 left-1/2 h-3.5 w-3.5 rounded-full bg-amber-300/80 animate-float-slow" />
          <div className="pointer-events-none absolute bottom-14 left-1/3 h-3 w-3 rounded-full bg-[#16a34a]/30 animate-float-slow" />
          <div className="pointer-events-none absolute top-20 right-16 h-5 w-5 rounded-full border-2 border-rose-300/80 animate-float-slow" />

          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="animate-fade-up text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-500">
                  Built for WhatsApp, Instagram DM &amp; TikTok!
                </p>

                <h1 className="animate-fade-up-delay-1 mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
                  One order link. Every order auto-summarized.
                </h1>

                <p className="animate-fade-up-delay-2 mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Stop taking orders in messy chats. Buyers fill one form, orders land in your dashboard, stock drops automatically, invoice is ready.
                </p>

                <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/signup"
                    className="group inline-flex items-center gap-2 rounded-md bg-[#16a34a] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 hover:bg-[#15803d] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-600/25 transition-all duration-200 active:translate-y-0"
                  >
                    Start free
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/order/demo"
                    className="inline-flex items-center gap-2 rounded-md border border-[#16a34a] bg-green-50/70 px-6 py-3.5 text-sm font-semibold text-[#16a34a] hover:bg-green-100 hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0"
                  >
                    Try demo
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50 hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0"
                  >
                    Seller login
                  </Link>
                </div>
              </div>

              {/* Right Column: Flat Modern Vector Illustration with subtle float */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="animate-float-slow w-full max-w-lg">
                  <svg
                    viewBox="0 0 520 400"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-auto drop-shadow-sm"
                    aria-label="Selldly Order Hub workflow illustration"
                  >
                    <ellipse cx="260" cy="215" rx="220" ry="155" fill="#F4F6FA" />
                    <circle cx="72" cy="108" r="10" fill="#FDE68A" />
                    <circle cx="445" cy="96" r="14" stroke="#FCA5A5" strokeWidth="3" />
                    <circle cx="430" cy="315" r="8" fill="#86EFAC" />

                    <rect x="65" y="305" width="390" height="12" rx="6" fill="#CBD5E1" />

                    <rect x="115" y="75" width="290" height="210" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
                    <rect x="115" y="75" width="290" height="34" rx="14" fill="#F8FAFC" />
                    <circle cx="136" cy="92" r="4" fill="#FCA5A5" />
                    <circle cx="150" cy="92" r="4" fill="#FCD34D" />
                    <circle cx="164" cy="92" r="4" fill="#86EFAC" />
                    <rect x="200" y="85" width="130" height="14" rx="7" fill="#E2E8F0" />

                    <rect x="135" y="126" width="78" height="46" rx="8" fill="#F0FDF4" stroke="#BBF7D0" />
                    <rect x="145" y="136" width="36" height="6" rx="3" fill="#86EFAC" />
                    <rect x="145" y="150" width="52" height="10" rx="5" fill="#16A34A" />

                    <rect x="223" y="126" width="78" height="46" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                    <rect x="233" y="136" width="36" height="6" rx="3" fill="#CBD5E1" />
                    <rect x="233" y="150" width="52" height="10" rx="5" fill="#0F172A" />

                    <rect x="311" y="126" width="74" height="46" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                    <rect x="321" y="136" width="32" height="6" rx="3" fill="#CBD5E1" />
                    <rect x="321" y="150" width="44" height="10" rx="5" fill="#16A34A" />

                    <rect x="135" y="188" width="250" height="24" rx="6" fill="#F8FAFC" />
                    <circle cx="150" cy="200" r="5" fill="#16A34A" />
                    <rect x="164" y="197" width="90" height="6" rx="3" fill="#475569" />
                    <rect x="330" y="194" width="44" height="12" rx="6" fill="#DCFCE7" />

                    <rect x="135" y="220" width="250" height="24" rx="6" fill="#F8FAFC" />
                    <circle cx="150" cy="232" r="5" fill="#F59E0B" />
                    <rect x="164" y="229" width="110" height="6" rx="3" fill="#475569" />
                    <rect x="330" y="226" width="44" height="12" rx="6" fill="#FEF3C7" />

                    <rect x="135" y="252" width="250" height="20" rx="6" fill="#F8FAFC" />
                    <circle cx="150" cy="262" r="5" fill="#16A34A" />
                    <rect x="164" y="259" width="76" height="6" rx="3" fill="#475569" />

                    <rect x="348" y="165" width="112" height="150" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                    <rect x="362" y="182" width="60" height="8" rx="4" fill="#0F172A" />
                    <rect x="362" y="198" width="84" height="24" rx="6" fill="#F4F6FA" />
                    <rect x="362" y="230" width="84" height="24" rx="6" fill="#F4F6FA" />
                    <rect x="362" y="268" width="84" height="28" rx="8" fill="#16A34A" />

                    <path d="M84 305 L90 272 L112 272 L118 305 Z" fill="#16A34A" />
                    <path d="M101 272 C95 250 82 246 78 236 C90 238 100 250 101 272 Z" fill="#22C55E" />
                    <path d="M101 272 C108 248 122 246 126 234 C112 238 103 250 101 272 Z" fill="#15803D" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section (SaasDesk #F4F6FA Split + Staggered 2x2 Elevated Cards with Hover) */}
        <section id="features" className="relative overflow-hidden bg-[#F4F6FA] py-20 sm:py-24">
          {/* Decorative background dots & ring */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute bottom-8 left-8 h-32 w-32 text-slate-300/70"
            viewBox="0 0 120 120"
            fill="currentColor"
          >
            {[0, 24, 48, 72, 96].map((x) =>
              [0, 24, 48, 72, 96].map((y) => (
                <circle key={`${x}-${y}`} cx={x + 8} cy={y + 8} r="2.5" />
              ))
            )}
          </svg>
          <div className="pointer-events-none absolute -top-16 right-12 h-56 w-56 rounded-full border-[28px] border-white/70" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-500">
                  Order Hub v1
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                  Revolutionize how you take social orders!
                </h2>
                <p className="mt-4 text-base text-slate-600 leading-relaxed">
                  Share one clean order form in your WhatsApp status, Instagram bio, or TikTok DM. No buyer login, automatic stock deduction, daily &amp; weekly recap, and instant invoices.
                </p>
                <div className="mt-7">
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-md bg-[#16a34a] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#15803d] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                  >
                    Start free
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-6">
                    <div className="group rounded-xl bg-white p-7 shadow-lg shadow-slate-200/70 border border-slate-100 hover:-translate-y-1.5 hover:shadow-xl hover:border-green-200 transition-all duration-300">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-[#16a34a] group-hover:bg-[#16a34a] group-hover:text-white group-hover:scale-105 transition-all duration-300">
                        <TrendingUp className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold text-slate-900">
                        Daily &amp; Weekly Recap
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        See today&apos;s orders, weekly revenue, status counts, and private profit per order at a glance.
                      </p>
                    </div>

                    <div className="group rounded-xl bg-white p-7 shadow-lg shadow-slate-200/70 border border-slate-100 hover:-translate-y-1.5 hover:shadow-xl hover:border-green-200 transition-all duration-300">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-[#16a34a] group-hover:bg-[#16a34a] group-hover:text-white group-hover:scale-105 transition-all duration-300">
                        <PackageCheck className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold text-slate-900">
                        Auto Stock Deduction
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        Stock drops automatically when an order is placed. Items at 0 show &ldquo;Sold out&rdquo; and lock.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6 sm:mt-8">
                    <div className="group rounded-xl bg-white p-7 shadow-lg shadow-slate-200/70 border border-slate-100 hover:-translate-y-1.5 hover:shadow-xl hover:border-green-200 transition-all duration-300">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-[#16a34a] group-hover:bg-[#16a34a] group-hover:text-white group-hover:scale-105 transition-all duration-300">
                        <FileText className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold text-slate-900">
                        Instant PDF &amp; WA Invoice
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        Generate ORD-YYYYMMDD-001 invoices, download PDF, or copy payment reminders for Unpaid orders.
                      </p>
                    </div>

                    <div className="group rounded-xl bg-white p-7 shadow-lg shadow-slate-200/70 border border-slate-100 hover:-translate-y-1.5 hover:shadow-xl hover:border-green-200 transition-all duration-300">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-[#16a34a] group-hover:bg-[#16a34a] group-hover:text-white group-hover:scale-105 transition-all duration-300">
                        <Users className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold text-slate-900">
                        Automatic Customer CRM
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        Every buyer&apos;s name, phone, address, total orders, and total spent are saved automatically.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section (SaasDesk Highlighted Top-Header Card Style + Hover Lift) */}
        <section id="pricing" className="relative overflow-hidden bg-white py-20 sm:py-24">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-12 right-10 h-32 w-32 text-green-200/70"
            viewBox="0 0 120 120"
            fill="currentColor"
          >
            {[0, 24, 48, 72, 96].map((x) =>
              [0, 24, 48, 72, 96].map((y) => (
                <circle key={`${x}-${y}`} cx={x + 8} cy={y + 8} r="2.5" />
              ))
            )}
          </svg>
          <div className="pointer-events-none absolute bottom-12 left-10 h-16 w-16 rounded-full border-4 border-amber-200/70" />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-500">
                Plans &amp; Pricing
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Choose the plan that fits your business
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Start free (1 order link, up to 10 orders/month). Launching price $9 for first 50 users (normal price $15/month).
              </p>
              <div className="mt-4">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#16a34a] bg-green-50/70 px-4 py-2 text-xs font-semibold text-[#16a34a] hover:bg-green-100 transition-colors"
                >
                  Try demo dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto items-stretch">
              <div className="rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/70 overflow-hidden flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300">
                <div>
                  <div className="bg-[#16a34a] px-7 py-6 text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold uppercase tracking-wider">Monthly</span>
                      <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold">
                        First 50 users
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2.5">
                      <span className="text-lg text-green-100 line-through">$15/month</span>
                      <span className="text-4xl font-extrabold">$9</span>
                      <span className="text-sm text-green-100">/month</span>
                    </div>
                  </div>

                  <div className="p-7">
                    <p className="text-sm text-slate-600">
                      Launching price $9 for first 50 users. Cancel anytime.
                    </p>
                    <ul className="mt-6 space-y-3 text-sm text-slate-700">
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        1 public order link (/order/your-store)
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        Unlimited products &amp; orders
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        Auto stock drop &amp; Customer CRM
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        Profit per order, PDF invoice &amp; buyer tracking
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="px-7 pb-7">
                  <Link
                    href="/signup"
                    className="block w-full rounded-md bg-[#16a34a] py-3.5 text-center text-sm font-semibold text-white hover:bg-[#15803d] hover:shadow-md transition-all duration-200"
                  >
                    Start free
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 overflow-hidden flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-2xl hover:border-green-200 transition-all duration-300">
                <div>
                  <div className="border-b border-slate-100 bg-slate-50 px-7 py-6">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold uppercase tracking-wider text-slate-700">
                        Lifetime
                      </span>
                      <span className="rounded-full bg-slate-200/80 px-3 py-0.5 text-xs font-semibold text-slate-700">
                        One-time
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold text-slate-900">$79</span>
                      <span className="text-sm text-slate-600">lifetime</span>
                    </div>
                  </div>

                  <div className="p-7">
                    <p className="text-sm text-slate-600">
                      Pay once and use Selldly Order Hub forever without monthly bills.
                    </p>
                    <ul className="mt-6 space-y-3 text-sm text-slate-700">
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        Everything in Monthly plan
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        No recurring subscription
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        All Order Hub v1 updates included
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-[#16a34a] shrink-0" />
                        Priority seller onboarding
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="px-7 pb-7">
                  <Link
                    href="/signup"
                    className="block w-full rounded-md border border-slate-300 bg-white py-3.5 text-center text-sm font-semibold text-slate-900 hover:bg-slate-50 hover:border-slate-400 transition-all duration-200"
                  >
                    Start free
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section (SaasDesk 2-Column Q&A with Hover) */}
        <section id="faq" className="bg-[#F4F6FA] py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-500">
                FAQ
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Frequently asked questions
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  q: "Do my buyers need to create an account?",
                  a: "No. Buyers open your /order/[your-slug] link on any phone browser, pick products, and tap Place Order without logging in.",
                },
                {
                  q: "What happens when a product reaches 0 stock?",
                  a: "Stock decreases automatically on every order. When stock hits 0, the product displays Sold out and cannot be ordered.",
                },
                {
                  q: "Can buyers see my cost price (HPP)?",
                  a: "Never. Cost price is private to your seller dashboard and is only used to calculate your profit per order.",
                },
                {
                  q: "How do buyers track their order status?",
                  a: "Buyers can visit /track and enter their order ID (like ORD-20261211-001) or phone number to see New, Paid, Shipped, or Done.",
                },
              ].map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl bg-white p-6 border border-slate-100 shadow-sm hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md transition-all duration-200"
                >
                  <h3 className="text-base font-bold text-slate-900">{item.q}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner (SaasDesk Rounded Full-Width Banner with Background Shapes) */}
        <section className="bg-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-2xl bg-[#16a34a] px-6 py-12 sm:px-12 text-center text-white shadow-xl shadow-green-600/20">
              <div className="pointer-events-none -top-12 -left-12 absolute h-44 w-44 rounded-full bg-white/10" />
              <div className="pointer-events-none -bottom-16 -right-12 absolute h-56 w-56 rounded-full bg-white/10" />
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute top-6 right-8 h-24 w-24 text-white/20"
                viewBox="0 0 120 120"
                fill="currentColor"
              >
                {[0, 24, 48, 72, 96].map((x) =>
                  [0, 24, 48, 72, 96].map((y) => (
                    <circle key={`${x}-${y}`} cx={x + 8} cy={y + 8} r="2.5" />
                  ))
                )}
              </svg>
              <div className="relative inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold mb-4">
                <BellRing className="h-3.5 w-3.5" />
                Ready in 60 seconds
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Ready to stop taking orders in messy chats?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-green-50 max-w-xl mx-auto">
                Create your one order link today, auto-summarize every order, and keep your stock accurate.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto rounded-md bg-white px-7 py-3.5 text-sm font-bold text-[#16a34a] hover:bg-green-50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                >
                  Start free
                </Link>
                <Link
                  href="/track"
                  className="w-full sm:w-auto rounded-md border border-white/40 bg-transparent px-7 py-3.5 text-sm font-bold text-white hover:bg-white/15 hover:-translate-y-0.5 transition-all duration-200"
                >
                  Track an order
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SaasDesk Multi-column White Footer */}
      <footer className="border-t border-slate-200 bg-white pt-14 pb-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-slate-100">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="text-2xl font-extrabold tracking-tight text-slate-900">
                Selldly<span className="text-[#16a34a]">.</span>
              </Link>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                One order link for WhatsApp, Instagram DM, and TikTok sellers.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#features" className="hover:text-[#16a34a] transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-[#16a34a] transition-colors">Pricing</a></li>
                <li><a href="#faq" className="hover:text-[#16a34a] transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">Seller</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link href="/signup" className="hover:text-[#16a34a] transition-colors">Start free</Link></li>
                <li><Link href="/login" className="hover:text-[#16a34a] transition-colors">Seller login</Link></li>
                <li><Link href="/dashboard" className="hover:text-[#16a34a] transition-colors">Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">Buyer</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link href="/track" className="hover:text-[#16a34a] transition-colors">Track order</Link></li>
              </ul>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-slate-500">
            &copy; 2026 Selldly Order Hub. All rights reserved.
          </p>
        </div>
      </footer>

      {/* SaasDesk Floating Back-to-Top Button */}
      <a
        href="#home"
        aria-label="Back to top"
        className="fixed bottom-6 right-6 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#16a34a] text-white shadow-lg shadow-green-600/30 hover:bg-[#15803d] hover:-translate-y-1 transition-all duration-200"
      >
        <ArrowUp className="h-5 w-5" />
      </a>
    </div>
  );
}
