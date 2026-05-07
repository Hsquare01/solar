# PRD — Solar Referral System (Ratandeep Traders)

## Original Request
"see my project and i wan to make some api connections and integrations in it"

User shared:
- Frontend repo: https://github.com/Shubleen1/solar_fe.git (React + TS + Vite)
- Backend repo: https://github.com/Shubleen1/solar_be.git (Node.js/Express + Mongoose)

## Architecture (May 2026)
- **Frontend** `/app/frontend` — React 19 + TS + Vite. Port 3000 via `yarn start`. Uses `VITE_API_URL` (= `${REACT_APP_BACKEND_URL}/api`) for axios.
- **Backend** `/app/backend` — Node.js + Express + Mongoose. Port 8001 via `node server.js`. All routes prefixed `/api`.
- **Database** — MongoDB local at `mongodb://localhost:27017/solar-referral`.
- **Supervisor** — manages frontend, backend, mongodb.

## Personas
1. **Public visitor** — browses Home/Services/Projects/About, submits Contact (Query) form.
2. **User (Referrer)** — registers → auto-gets referral code → tracks earnings/referrals at `/user-portal`.
3. **Admin** — manages users, queries, payments (incl. invoice email + UPI), analytics at `/admin`.

## Core Requirements
- Auth (JWT): register, login, role-based (`user`, `admin`), forgot/reset password.
- Public lead capture (Contact form → `/queries/submit`).
- Admin: view/update/delete queries; view/delete users; create payments; send invoice emails; **collect via UPI deep-link + QR**.
- User: profile, dashboard, referrals, earnings.
- Referral: each user gets unique code; track referred users + commissions.
- Email notifications via nodemailer + Gmail SMTP.

## Implemented (May 7, 2026)
### Session 1
- ✅ Wired FE↔BE on Emergent (single-pod). Renamed routes — `/api` prefix; `/queries/submit` alias; `/api/referrals` (plural).
- ✅ Fixed Linux case-sensitive imports: `Customer.js`, `Payment.js`.
- ✅ Fixed Contact form URL bug (missing `/`).
- ✅ Vite bound to 0.0.0.0:3000 with HMR over WSS.
- ✅ Supervisor reconfigured to run Node backend on port 8001.

### Session 2 — Integrations
- ✅ **Gmail SMTP via nodemailer** — wired with App Password (`zqxi mckm xplj dnrx`). Real emails verified delivered (welcome email + reset email + invoice email). Backend log shows `📧 Email sent to <addr>`.
- ✅ **Forgot-password flow** — `POST /api/auth/forgot-password` (no email enumeration, generic 200), `POST /api/auth/reset-password` (1h JWT, purpose-claim verification, bcrypt re-hash).
- ✅ **Forgot/Reset frontend pages** — `ForgetPassword.tsx` calls API; new `ResetPassword.tsx` page on `/reset-password?token=...` route.
- ✅ **UPI payment** (no payment gateway, no fees) — `POST /api/payments/upi` returns UPI deep-link (`upi://pay?...`) + QR data URL. New `UpiModal` on Admin Payment page with "📱 UPI" button per invoice — shows QR, amount, UPI ID, "Open in UPI App" deep-link, copy buttons. Works with GPay, PhonePe, Paytm, BHIM.
- ✅ **Hardened** `send-invoice-email` with try/catch + JSON error response.
- ✅ Fully verified by testing agent — **29/29 backend tests passed (100%)**.

## Integrations Status
- ✅ MongoDB — connected.
- ✅ JWT auth — bcrypt, 30d login tokens, 1h reset tokens.
- ✅ Nodemailer / Gmail SMTP — **LIVE** (App Password configured).
- ✅ UPI payments — LIVE via deep-link/QR (no API keys needed).
- ❌ Razorpay/Stripe — explicitly skipped per user request.
- ❌ WhatsApp / SMS OTP — not in scope.

## Backlog (P0 → P2)
**P0 — none blocking core flow**
**P1 — feature additions:**
- [ ] Confirm UPI ID — currently using placeholder `ratandeeptraders1@okicici`. User to confirm correct merchant UPI ID.
- [ ] WhatsApp Cloud API for new-query notifications to admin.
- [ ] Admin commission-payout endpoint (Lead model already has `commissionStatus`).

**P2 — polish:**
- [ ] Protect `GET /api/queries` with admin auth (currently public).
- [ ] Consolidate `EMAIL_USER`/`MAIL_USER` env vars to a single pair.
- [ ] CORS allowlist for production.
- [ ] zod/joi validation middleware.

## Test Credentials
See `/app/memory/test_credentials.md`.

## Verified Endpoints (last test run: 29/29 passing)
- `GET  /api/`                              → 200 health
- `POST /api/auth/register`                 → 201
- `POST /api/auth/login`                    → 200
- `POST /api/auth/forgot-password`          → 200 (always generic, no enum)
- `POST /api/auth/reset-password`           → 200 valid / 400 invalid token
- `POST /api/queries/submit` (alias)        → 201
- `GET  /api/queries`                       → 200
- `GET  /api/user`                          (auth) → 200
- `GET  /api/referrals/my-stats`            (auth) → 200
- `POST /api/payments/upi`                  → 200 (returns upiUri + qrDataUrl + payeeId)
- `POST /api/payments/send-invoice-email`   → 200 (Gmail SMTP) / graceful 500 on failure
