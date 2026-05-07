# PRD — Solar Referral System (Ratandeep Traders)

## Original Request
"see my project and i wan to make some api connections and integrations in it"

User shared:
- Frontend repo: https://github.com/Shubleen1/solar_fe.git (React + TS + Vite)
- Backend repo: https://github.com/Shubleen1/solar_be.git (Node.js/Express + Mongoose)

## Architecture (post-integration, May 2026)
- **Frontend** `/app/frontend` — React 19 + TS + Vite. Runs on port 3000 via `yarn start`. Uses `VITE_API_URL` (= `${REACT_APP_BACKEND_URL}/api`) for all axios calls.
- **Backend** `/app/backend` — Node.js + Express + Mongoose. Runs on port 8001 via `node server.js`. All routes prefixed with `/api`.
- **Database** — MongoDB local on `mongodb://localhost:27017/solar-referral`.
- **Supervisor** — manages frontend, backend, mongodb processes.

## Personas
1. **Public visitor** — browses Home/Services/Projects/About, submits Contact (Query) form.
2. **User (Referrer)** — registers (auto-gets referral code), shares it, tracks earnings/referrals at `/user-portal`.
3. **Admin** — manages users, queries, payments, and analytics at `/admin`.

## Core Requirements
- Auth (JWT): register, login, role-based access (`user`, `admin`).
- Public lead capture (`/queries/submit` from Contact form).
- Admin: view/update/delete queries; view/delete users; create payments; send invoice emails.
- User: view own profile, dashboard, referrals, earnings.
- Referral system: each user gets unique referral code; track referred users + commissions.
- Email notifications (welcome email, invoice email) via nodemailer + Gmail SMTP.

## Implemented (May 7, 2026)
- ✅ Wired frontend to backend (single-pod hosting on Emergent).
- ✅ Renamed routes — added `/api` prefix on backend; added `/queries/submit` alias for FE; mounted referral routes at `/api/referrals` (plural).
- ✅ Fixed model file casing (Linux case-sensitive): `Customer.js`, `Payment.js`.
- ✅ Fixed Contact form URL bug (missing `/` between base and path).
- ✅ Vite configured to bind 0.0.0.0:3000, allow all hosts, HMR via wss.
- ✅ Supervisor reconfigured to run Node backend on port 8001.
- ✅ End-to-end verified: health, register, login, contact-form, queries list (auth), users list (auth), referrals stats.

## Integrations Status
- ✅ MongoDB — connected & working.
- ✅ JWT auth — bcrypt hashing, 30-day tokens.
- 🟡 **Nodemailer / Gmail SMTP** — code in place (`utils/sendEmail.js`, `routes/payments.js`). Requires `EMAIL_USER`, `EMAIL_PASS`, `MAIL_USER`, `MAIL_PASS` (Gmail App Password) in `/app/backend/.env`. Currently empty → emails will fail silently.
- ❌ **Razorpay/Stripe payments** — not wired. Current `/payments/create` only stores Payment doc in DB; no gateway charge.
- ❌ **Forgot-password flow** — frontend page exists but no backend endpoint yet.
- ❌ **WhatsApp / SMS OTP** — not wired (frontend has WhatsApp floating button only).

## Backlog (P0 → P2)
**P0 — needed for core flow:**
- [ ] User to share Gmail App Password (or alternative SMTP) so welcome/invoice emails actually send.
- [ ] Implement forgot-password endpoint + reset-password flow.

**P1 — feature additions:**
- [ ] Razorpay (or Stripe) integration for online invoice payments.
- [ ] Admin endpoint to mark/lookup commission as paid (model fields exist on `Lead`).
- [ ] WhatsApp Cloud API for query notifications to admin.

**P2 — polish:**
- [ ] Move FE auth interceptor to refresh tokens silently.
- [ ] Add server-side validation middleware (e.g., zod/joi).
- [ ] Replace plain `cors()` with allowlist for prod.

## Test Credentials
See `/app/memory/test_credentials.md`.

## Verified Endpoints
- `GET  /api/` → health
- `POST /api/auth/register` → 201
- `POST /api/auth/login`    → 200
- `POST /api/queries/submit` (alias of `/queries/save`) → 201
- `GET  /api/queries`        (auth) → 200
- `GET  /api/user`           (auth) → 200
- `GET  /api/referrals/my-stats` (auth) → 200
- `POST /api/payments/send-invoice-email` → requires Gmail credentials
