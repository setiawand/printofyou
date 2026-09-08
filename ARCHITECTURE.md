# Architecture — Figurku.id

Companion to `PRD.md`. This document defines the technical implementation for the Phase 1 (P0) scope. Written to be handed to Claude Code as build context.

---

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 14+ (App Router), TypeScript, Tailwind CSS | Single deployable for frontend + API routes; good mobile perf; Vercel-native |
| Backend | Next.js API routes / Route Handlers (serverless) | No separate backend service needed at this scale; keeps secrets server-side |
| Database | Supabase (Postgres) | Generous free tier, built-in auth if needed later, row-level security available |
| File storage | Supabase Storage | Stores uploaded photos and generated 3D model files (GLB/OBJ); signed URLs for access |
| Payment gateway | Midtrans Snap | Indonesia-native, supports QRIS/GoPay/bank transfer, well-documented webhook system |
| 3D generation | Tripo API | Called server-side only, never exposed to client |
| Notifications | WhatsApp Business API or Fonnte/Wablas (3rd-party WA gateway) | See PRD Open Questions — pick one before build |
| Hosting | Vercel | Zero-config Next.js deploys, serverless functions included |

**Do not** call Tripo or Midtrans directly from client-side code at any point — both require secret keys.

## 2. High-Level Flow

```
Customer (mobile browser)
      │
      ▼
Next.js frontend (order flow UI)
      │
      ▼
Next.js API routes  ──────► Supabase (Postgres + Storage)
      │        │
      │        └────► Tripo API (server-side call, generates 3D preview)
      │
      └────► Midtrans (payment) ──webhook──► API route confirms payment
      │
      └────► WhatsApp gateway (status notifications)
```

## 3. Data Model

### `orders`

| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_code | text, unique | Human-facing ID, e.g. `FGK-2026-0847` |
| customer_phone | text | Used for order lookup + WA notifications |
| customer_email | text, nullable | Optional fallback contact |
| photo_url | text | Supabase Storage signed path |
| style | text | `chibi` \| `simpsons` \| `minecraft` \| `8bit` |
| fulfillment_type | text | `print_9cm` \| `print_12cm` \| `digital` |
| price_idr | integer | Price at time of order (snapshot, not live-computed later) |
| shipping_idr | integer | 0 for digital orders |
| status | text | See state machine below |
| revisions_used | integer, default 0 | Enforced max 3 server-side |
| max_revisions | integer, default 3 | Kept as a column, not a hardcoded constant, so it's adjustable per-order if needed later |
| digital_terms_accepted_at | timestamptz, nullable | Only set for digital orders; null blocks payment confirmation for digital orders |
| design_approved_at | timestamptz, nullable | **This is the anchor for the 3-day fulfillment promise** |
| shipped_at | timestamptz, nullable | |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### `order_generations`

Tracks each Tripo call (initial + revisions) per order — needed for the revision-cap enforcement and for debugging.

| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_id | uuid, FK → orders.id | |
| generation_index | integer | 0 = initial, 1-3 = revisions |
| tripo_job_id | text | Tripo's own job/task ID |
| model_url | text, nullable | Supabase Storage path once ready |
| status | text | `pending` \| `ready` \| `failed` |
| created_at | timestamptz | |

### `payments`

| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_id | uuid, FK → orders.id | |
| midtrans_transaction_id | text | |
| amount_idr | integer | |
| method | text | `qris` \| `gopay` \| `bank_transfer` |
| status | text | `pending` \| `confirmed` \| `failed` |
| webhook_payload | jsonb | Raw webhook body, stored for audit/debugging |
| confirmed_at | timestamptz, nullable | |

## 4. Order State Machine

```
pending_payment
      │  (Midtrans webhook confirms payment)
      ▼
paid
      │  (backend triggers Tripo call automatically)
      ▼
generating
      │  (Tripo returns model)
      ▼
awaiting_review ──┐
      │           │ (customer requests revision, revisions_used < 3)
      │           ▼
      │      generating (loop back, revisions_used += 1)
      │
      │  (customer approves — design_approved_at is set here)
      ▼
approved
      │
      ├── fulfillment_type = print_9cm/12cm ──► printing ──► shipped
      │
      └── fulfillment_type = digital ──► delivered
```

**Enforcement rules the backend must apply, not just the frontend:**
- A revision request when `revisions_used >= max_revisions` must be rejected by the API (HTTP 409), regardless of what the UI shows.
- `status` can only move to `approved` from `awaiting_review` — never skip states.
- Payment confirmation can only come from a verified Midtrans webhook signature — never from a client-side "I paid" call.
- For digital orders, the API must reject checkout completion if `digital_terms_accepted_at` is null.

## 5. API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/orders` | POST | Create a new order (photo uploaded, style/size chosen, status = `pending_payment`) |
| `/api/orders/[id]/checkout` | POST | Initiate Midtrans Snap transaction, returns payment token/redirect |
| `/api/payments/webhook` | POST | Midtrans webhook receiver — verifies signature, updates `payments` and `orders.status` |
| `/api/orders/[id]/generate` | POST (internal, triggered by webhook handler) | Calls Tripo API server-side, creates `order_generations` row |
| `/api/orders/[id]/revise` | POST | Customer requests revision; checks `revisions_used < max_revisions` before calling Tripo again |
| `/api/orders/[id]/approve` | POST | Sets `design_approved_at`, moves status to `approved`, triggers WA notification |
| `/api/orders/[id]/status` | GET | Order lookup (used by customer-facing status check, P1) |
| `/api/admin/orders` | GET | Operator's order list view (should be behind basic auth — see Security) |
| `/api/admin/orders/[id]/advance` | POST | Operator manually advances status (e.g. → `printing`, → `shipped`), triggers notification |

## 6. Third-Party Integration Notes

**Tripo API**
- Called only from `/api/orders/[id]/generate` and `/api/orders/[id]/revise`, both server-side.
- Store the returned model file in Supabase Storage rather than relying on Tripo's own hosting long-term (avoids broken links if Tripo changes URLs).
- Handle failure states explicitly — Tripo generation can fail; the order should show a clear "generation failed, retrying" state rather than hanging silently.

**Midtrans**
- Use Snap (hosted checkout) for v1 — fastest to integrate, handles QRIS/GoPay/bank transfer without you building custom payment UI for each method.
- Webhook signature verification is mandatory — do not trust unsigned webhook calls.
- Store the raw webhook payload in `payments.webhook_payload` for audit trail.

**WhatsApp notifications**
- Trigger points: payment confirmed, design ready for review, design approved, order shipped/delivered.
- Keep message templates short and in Indonesian, matching the tone already established in the order-flow prototype (e.g., "Pesanan #FGK-2026-0847 kamu sudah dibayar. Kami sedang membuat model 3D-nya.").

## 7. Security Considerations

- All secret keys (Tripo, Midtrans server key, WA gateway token) live in environment variables, never in client bundles.
- Admin routes (`/api/admin/*`) need at minimum a simple auth gate (e.g., a single shared admin password via NextAuth credentials provider, or Supabase Auth with a single operator account) — does not need to be elaborate for a solo operator, but must not be publicly accessible.
- Rate-limit `/api/orders/[id]/revise` and `/api/orders` to prevent abuse (e.g., someone scripting many free generations).
- Validate uploaded photo file type and size server-side, not just client-side.

## 8. Environment Variables (expected)

```
TRIPO_API_KEY=
MIDTRANS_SERVER_KEY=
MIDTRANS_CLIENT_KEY=
MIDTRANS_IS_PRODUCTION=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
WHATSAPP_API_KEY=
ADMIN_PASSWORD=
```

## 9. What Already Exists

A full interactive HTML/JS prototype of the customer-facing order flow (`figure-order-flow.html`) already defines the exact screens, copy (Indonesian), pricing logic, and interaction states (upload, style/size incl. digital-only, payment, revision-capped review with approval stamp, confirmation). Treat this prototype as the UI/UX source of truth — the Next.js build should implement this flow's logic and visual language (see `DESIGN.md`) rather than redesigning it from scratch.

## 10. Suggested Build Order

1. Scaffold Next.js + Supabase project, set up `orders`/`order_generations`/`payments` tables.
2. Build the customer-facing flow UI (port from the HTML prototype) as real React components, wired to local state first (no backend yet).
3. Wire up photo upload → Supabase Storage.
4. Wire up Midtrans Snap checkout + webhook handler.
5. Wire up Tripo generation call, triggered after payment confirmation.
6. Implement revision endpoint with server-side cap enforcement.
7. Implement approval endpoint (sets `design_approved_at`).
8. Build minimal operator order list + status-advance endpoint.
9. Wire up WhatsApp notifications at each trigger point.
10. End-to-end test with a real (small) payment in Midtrans sandbox mode before going live.
