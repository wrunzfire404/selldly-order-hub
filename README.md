# Selldly Order Hub

One order link. Every order auto-summarized.

Built with **Next.js (App Router)**, **Tailwind CSS**, and **Supabase (Auth + Postgres)**.

## Setup

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
2. Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```

## Routes

- `/` — Landing page with pricing
- `/signup` & `/login` — Seller authentication
- `/dashboard` — Orders list, today's orders & revenue, status filter/updates, profit per order, and invoice copy/print
- `/dashboard/products` — Add, edit, and delete products (including private cost price / HPP)
- `/order/[seller-slug]` — Mobile-first public order form (no buyer login required; stock decrements atomically on order placement)
