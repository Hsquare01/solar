# PRD — Solar Referral System (Ratandeep Traders)

## Original Request
"see my project and i wan to make some api connections and integrations in it"
Frontend repo: https://github.com/Shubleen1/solar_fe.git
Backend repo:  https://github.com/Shubleen1/solar_be.git

## Architecture (May 2026)
- **Frontend** `/app/frontend` — React 19 + TS + Vite. Port 3000 via `yarn start`. Uses `REACT_APP_BACKEND_URL` (Emergent platform-managed) — Vite has `envPrefix: ['VITE_', 'REACT_APP_']`.
- **Backend** `/app/backend` — Node.js + Express + Mongoose. Port 8001 via `node server.js`. Routes prefixed `/api`.
- **DB** — MongoDB local at `MONGO_URL` with `DB_NAME=solar-referral`.

## Personas
1. **Public visitor** — browses Home/Services/Projects/About, submits Contact form.
2. **Affiliate (User)** — auto-gets referral code, shares via QR/link/WhatsApp/email, tracks earnings.
3. **Admin** — manages queries, users, payments (invoice + UPI), sends invoice emails.

## Implemented (Sessions 1-3, May 7, 2026)

### Session 1 — Wiring
- ✅ Imported solar_fe + solar_be into `/app/frontend` and `/app/backend`.
- ✅ Renamed routes — `/api` prefix; `/queries/submit` alias; `/api/referrals` (plural).
- ✅ Fixed Linux case-sensitive imports (Customer.js, Payment.js).
- ✅ Vite bound to 0.0.0.0:3000 with HMR over WSS.
- ✅ Supervisor config rewritten to run Node backend.

### Session 2 — Integrations
- ✅ **Gmail SMTP via nodemailer** — App Password `zqxi mckm xplj dnrx`. Real emails delivered.
- ✅ **Forgot-password flow** — `/api/auth/forgot-password` (no enumeration), `/api/auth/reset-password` (1h JWT).
- ✅ Frontend `ForgetPassword.tsx` + new `ResetPassword.tsx` page at `/reset-password`.
- ✅ **UPI payment (no gateway)** — `/api/payments/upi` returns deep-link + QR. Admin UPI modal with "Open in UPI App", "Copy", "Share via WhatsApp" buttons.
- ✅ Hardened `/api/payments/send-invoice-email` with try/catch.
- ✅ Backend tests **29/29 passed**.

### Session 3 — UPI for Customers
- ✅ Invoice email now embeds **UPI QR + Pay Now button** so customers see them.
- ✅ Public `/pay?inv=X&amount=Y&name=Z` page — no login needed; admin can WhatsApp this URL.
- ✅ "Share Pay Link via WhatsApp" button in admin UPI modal (opens WA pre-filled to customer phone).

### Session 4 — User UX + Admin Invoice Logic + Deploy Prep
- ✅ **User Referral QR** — `qrcode.react` installed; UserOverview shows inline QR + modal QR + downloadable PNG.
- ✅ **Mobile-responsive UserLayout** — hamburger menu drawer, sticky topbar, all user pages adapted (cards on mobile, table on desktop).
- ✅ Redesigned **UserOverview / UserReferrals / UserEarnings / UserProfile** with proper visual hierarchy.
- ✅ **AdminPayment GST logic**:
  - Residential → GST **included** in project price (8.9% back-calculated for display).
  - Commercial / Industrial / Agricultural → GST **excluded** (added on top).
  - GST mode toggle ("incl." / "excl.") for manual override.
- ✅ **Per-watt pricing** for commercial > 23 kW — admin enters ₹/Watt, system auto-calculates total.
- ✅ **No auto-PDF** when saving project cost — PDF only via dedicated "⬇ PDF" button.
- ✅ KPI cards renamed: "Total Project Value" + "Billed (paid started)".

### Deployment Readiness
- ✅ db.js reads `MONGO_URL || MONGO_URI`.
- ✅ All `FRONTEND_URL` usages fall back to `APP_URL`.
- ✅ Frontend `api.ts` uses `REACT_APP_BACKEND_URL` (with `VITE_API_URL` fallback).
- ✅ Vite `envPrefix` allows `REACT_APP_*` at build time.
- ✅ `userController.js` no localhost:5173 fallback.
- ✅ `userService.js` getMyReferrals limited to 100 (memory bound).
- ✅ `referralService.js` defends against missing `frontendUrl`.
- ✅ `npx tsc --noEmit` passes (zero TypeScript errors).

## Integrations Status
- ✅ MongoDB — `MONGO_URL` + `DB_NAME=solar-referral`.
- ✅ JWT auth — bcrypt, 30d login, 1h reset.
- ✅ Nodemailer / Gmail SMTP — LIVE (real App Password).
- ✅ UPI deep-link + QR (no gateway, no fees).
- ❌ Razorpay/Stripe — explicitly skipped per user.

## Backlog (P0 → P2)
- [ ] **Confirm UPI ID** — currently `ratandeeptraders1@okicici` placeholder.
- [ ] WhatsApp Cloud API for new-query alerts to admin.
- [ ] Admin commission-payout endpoint.
- [ ] Protect `GET /api/queries` with admin auth (currently public).
- [ ] CORS allowlist for prod.
- [ ] Replace JWT_SECRET with stronger random in production env.

## Test Credentials
See `/app/memory/test_credentials.md`.
