# Figurku.id

Custom photo-to-figure ordering platform for the Indonesian market. Customers
upload a photo, pick a style and fulfillment option, pay via Midtrans, review
an AI-generated 3D preview, and approve the final design before print/ship or
digital delivery.

See `PRD.md`, `ARCHITECTURE.md`, and `DESIGN.md` (project docs) for full
product, technical, and visual specs. This repo currently implements the
Phase 1 scaffold: project setup, the kraft/ink-stamp design system, the
customer-facing order flow UI (local state, no backend wiring yet), and the
Supabase schema.

## Stack

- Next.js 14+ (App Router), TypeScript, Tailwind CSS v4
- Supabase (Postgres + Storage)
- Midtrans Snap (payment) — not yet wired
- Tripo API (3D generation) — not yet wired

## Getting Started

```bash
npm install
cp .env.example .env.local # fill in secrets
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database

SQL migrations live in `supabase/migrations/`. Apply `0001_init.sql` against
your Supabase project to create the `orders`, `order_generations`, and
`payments` tables.

## Project Structure

- `src/components/order-flow/` — the customer-facing order flow (ticket-strip
  step tracker, upload, style/size selection, preview stage, approval stamp)
- `src/lib/pricing.ts` — style/fulfillment options and pricing (placeholder
  values — see Open Questions in `PRD.md`)
- `src/lib/supabase/` — server (service-role) and browser (anon-key) Supabase
  clients
- `src/types/database.ts` — types mirroring the Supabase schema
