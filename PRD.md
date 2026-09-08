# PRD — Figurku.id (Custom Photo-to-Figure Ordering Platform)

**Status:** Draft v1
**Owner:** [Your name]
**Market:** Indonesia (domestic, IDR pricing)

---

## 1. Problem Statement

Customers who want a personalized 3D-printed action figure of themselves currently have no self-serve way to order one in Indonesia. Existing options are either raw print-for-hire services (Tokopedia/Shopee, priced per gram, no design help) or fully manual WhatsApp-based custom shops (slow, no visual preview before payment, high back-and-forth). There is no local service that takes a photo, auto-generates a stylized 3D model, lets the customer approve it, and delivers a finished printed figure — end to end, self-serve, upfront payment.

The founder is a solo operator with one FDM (PLA) printer and no resin capability, so the service must be scoped to what one person can realistically produce and ship.

## 2. Goals

1. Let a customer go from photo upload to paid, approved order with zero manual chat back-and-forth (self-serve funnel).
2. Protect the operator from refund disputes by capturing an explicit, timestamped design-approval step before printing starts.
3. Support two fulfillment paths from one flow: physical printed figure (9cm/12cm) and digital-file-only (no print).
4. Keep the print-and-paint fulfillment promise (max 3 business days, clock starts at design approval, not payment) visible and honest at every step.
5. Launch a working MVP a solo non-technical/semi-technical founder can operate without hiring support staff.

## 3. Non-Goals (v1)

- **Resin printing** — operator does not have resin equipment; out of scope entirely, not just v1.
- **Customer accounts / login** — v1 uses guest checkout with order lookup via order ID + phone number. Full auth system is a v2 consideration if repeat-customer volume justifies it.
- **Multi-language support** — Indonesian only for v1. English can be added later if international demand appears.
- **Real-time chat/support widget** — status updates go via WhatsApp notifications, not in-app chat, to avoid needing 24/7 staffing.
- **Admin analytics dashboard** — v1 admin needs are met by a simple order list/table. Charts, cohort analysis, etc. are v2+.
- **Automatic 3D file optimization/repair pipeline** — Tripo's raw output will need manual cleanup by the operator before printing; this is a manual step in v1, not automated.

## 4. Personas

**Customer (primary)** — Indonesian consumer, likely buying as a gift or for themselves, discovered via Instagram/TikTok, ordering on mobile, paying via QRIS/GoPay/bank transfer, expects a quick preview before committing to print.

**Operator (you)** — solo founder, manually reviews each approved 3D file, slices and prints on FDM, hand-finishes/paints, packs, ships, and updates order status. Needs a simple way to see: what's paid, what's approved and ready to print, what's shipped.

## 5. User Stories

**Customer**
- As a customer, I want to upload a photo and see it accepted before continuing, so I know my input was received correctly.
- As a customer, I want to choose a style (Chibi/Simpsons/Minecraft/8-Bit) and see what each looks like, so I can pick confidently.
- As a customer, I want to choose between a physical printed figure (9cm/12cm) or a digital-file-only option, so I can pick what fits my budget/need.
- As a customer, I want to see the total price (incl. shipping if physical) before paying, so there are no surprises.
- As a customer, I want to pay via QRIS, GoPay, or bank transfer, since these are the payment methods I trust and use daily.
- As a customer, I want to see a generated 3D preview of my figure after paying, so I can confirm it looks right before it's printed.
- As a customer, I want to request up to 3 free revisions of the design, so I can get it right without extra cost.
- As a customer, I want to explicitly approve the final design, understanding that approval starts the print process and print costs can't be refunded after this point.
- As a customer buying the digital-file-only option, I want to acknowledge that the file is for personal use only before I pay, so the terms are clear upfront.
- As a customer, I want to receive WhatsApp updates on my order status (paid → approved → printing → shipped), so I don't have to check back manually.
- As a customer, I want to see an order confirmation with an order ID and expected timeline, so I know what to expect and when.

**Operator**
- As the operator, I want every approved design auto-flagged as "ready to print" in one place, so I don't have to track orders manually in chat.
- As the operator, I want the system to enforce the 3-revision cap server-side, so a customer can't request unlimited free revisions by refreshing or retrying.
- As the operator, I want a record of the timestamp a customer approved their design, so I have evidence against refund disputes for printed orders.
- As the operator, I want a record of the personal-use terms acknowledgment for digital orders, so I have evidence against resale disputes.
- As the operator, I want to mark an order as "shipped" and have that trigger a customer notification, without needing to draft a message manually each time.

## 6. Functional Requirements

### P0 — Must-have for launch

| # | Requirement | Acceptance Criteria |
|---|---|---|
| 1 | Photo upload | Given a customer on the upload screen, when they select a JPG/PNG under 10MB, then the photo is accepted, previewed, and stored; invalid file types/sizes show a clear error. |
| 2 | Style & fulfillment selection | Given a customer has uploaded a photo, when they select a style (Chibi/Simpsons/Minecraft/8-Bit) and a fulfillment option (9cm print / 12cm print / digital file), then both selections are required before proceeding to payment. |
| 3 | Price calculation | Given a style + fulfillment combination, the correct price (incl. shipping for physical, excl. for digital) is shown before payment, matching current published pricing. |
| 4 | Payment | Given a customer reaches checkout, they can pay via QRIS, GoPay, or bank transfer through the payment gateway; payment must be confirmed via webhook before the order proceeds, not just client-side. |
| 5 | Digital-order terms gate | Given a customer selects the digital-file-only option, they must check a "personal use only" acknowledgment checkbox before the pay button is enabled; this acknowledgment (with timestamp) is stored against the order. |
| 6 | Tripo generation | Given a confirmed payment, the system calls the Tripo API server-side (never client-side) with the photo and selected style, and returns a preview to the customer once ready. |
| 7 | Revision flow | Given a generated preview, the customer can request a revision up to 3 times total per order; the count is enforced server-side (not just hidden via UI state) and a 4th request is rejected with a clear message. |
| 8 | Approval & timestamp | Given a customer approves a design, the system records an immutable timestamp and the design is locked (no further free revisions); this timestamp is the anchor for the 3-day fulfillment promise on physical orders. |
| 9 | Order status tracking | Every order has a status: `paid` → `generating` → `awaiting_review` → `approved` → (`printing` → `shipped` for physical / `delivered` for digital). Status changes are timestamped. |
| 10 | Operator order view | Operator can see a list of all orders with status, customer contact, style/size, and can manually advance status (e.g., mark "printing", "shipped") which triggers a notification. |
| 11 | WhatsApp notifications | Customer receives a WhatsApp message on: payment confirmed, design ready for review, design approved, shipped (physical) / file delivered (digital). |

### P1 — Should-have, fast follow

| # | Requirement | Notes |
|---|---|---|
| 12 | Order lookup by ID + phone | Lets a guest customer check their own order status without an account. |
| 13 | Basic admin dashboard metrics | Orders this week, revenue this week, orders awaiting operator action. |
| 14 | Email as fallback notification channel | For customers without WhatsApp or if WA API has issues. |
| 15 | Downloadable file watermarking | Subtle mesh-level watermark on digital-only file exports, to discourage resale. |

### P2 — Future considerations, not built now but shouldn't be architecturally blocked

- Customer accounts with order history
- Multiple print material tiers (if operator adds a second printer/resin later)
- Referral/discount codes
- Multi-figure "family pack" orders in a single checkout

## 7. Non-Functional Requirements

- **Mobile-first**: majority of traffic expected from Instagram/TikTok on mobile; every screen must work well on a 375-420px viewport.
- **API key security**: Tripo API key and payment gateway secret keys must never be exposed client-side — all third-party API calls proxied through a backend.
- **Payment integrity**: order must never be marked "paid" from a client-side event alone; only a verified payment gateway webhook can confirm payment.
- **Revision cap integrity**: the 3-revision limit must be enforced in the backend/database, not just disabled in the UI, since a technical customer could otherwise bypass a client-only check.
- **Data retention**: uploaded customer photos and generated files should have a defined retention/deletion policy (see Open Questions — legal input needed).
- **Uptime**: no formal SLA needed for v1 (solo operator, not enterprise), but payment and generation flows should degrade gracefully with clear error messages if Tripo or the payment gateway is down.

## 8. Success Metrics

**Leading indicators (check weekly for first 4-8 weeks post-launch)**
- Upload → payment completion rate (target: establish baseline in week 1, aim to improve)
- Average revisions used per order (informs whether 3 is the right cap)
- % of orders that reach "approved" within 48 hours of first preview (flags stuck/abandoned reviews)

**Lagging indicators (check monthly)**
- Refund/dispute rate on physical orders (target: near-zero, validated by approval-timestamp evidence)
- Repeat customer rate
- Physical vs. digital-only order mix (informs whether digital option is cannibalizing or additive)

## 9. Open Questions

- **[Legal]** Terms of Service and Privacy Policy text — covering photo/likeness consent, minors in photos, personal-use restriction on digital files, refund policy — needs to be drafted properly, not just implied by UI copy. Blocking for launch.
- **[Legal/Ops]** Data retention period for uploaded customer photos and generated 3D files — how long are they kept, and is there a customer-facing deletion request process?
- **[Ops]** Confirm actual Tripo API pricing per generation (used Rp5.000/call as a planning estimate) — affects unit economics and pricing.
- **[Ops]** Confirm real electricity tariff and local filament supplier pricing (used Rp1.500/kWh and Rp180.000/kg as planning estimates).
- **[Product]** Should watermarking of digital-only files be P0 instead of P1, given resale is a real risk with no other DRM? Currently scoped as P1 fast-follow.
- **[Ops]** WhatsApp notification provider choice (official WhatsApp Business API vs. third-party like Fonnte/Wablas, common for Indonesian small businesses) — affects cost and setup complexity.

## 10. Timeline Considerations

No hard external deadline. Suggested phasing:

- **Phase 1 (MVP, P0 only)**: full customer funnel + operator order view + WhatsApp notifications. This is the buildable scope for an initial Claude Code implementation pass.
- **Phase 2 (P1)**: order lookup, admin metrics, watermarking, email fallback.
- **Phase 3 (P2)**: accounts, multi-material tiers, referral codes — revisit based on Phase 1/2 traction.
