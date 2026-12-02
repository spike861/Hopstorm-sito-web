# Security Policy & Secrets Architecture — Hop Storm

This document describes where secrets and configuration live for **Hop Storm (`www.hopstorm.it`)**, who holds access to each system, and the step-by-step procedures for rotating critical API keys without downtime.

---

## 1. Where Secrets Live

All sensitive credentials must remain strictly out of version control (`.env*` is ignored in `.gitignore`), out of `VITE_*` browser variables, and out of built static files (`dist/`). Built outputs are automatically verified on every pull request by `npm run check:dist`.

### A. Vercel Environment Variables (Web App & Serverless APIs)
Configured in **Vercel Dashboard → Project → Settings → Environment Variables** (scoped per environment: `Production`, `Preview`, `Development`):

| Variable | Visibility | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Server-only (`api/contact.ts`) | Authenticates transactional emails sent by `/api/contact` (Contact & Horeca Partner forms). |
| `CONTACT_TO` | Server-only (`api/contact.ts`) | Destination email(s) receiving form submissions (kept server-side so no recipient email appears in client bundles). |
| `CONTACT_FROM` | Server-only (`api/contact.ts`) | Verified sender address in Resend (e.g. `Hop Storm <noreply@hopstorm.it>`). |
| `TURNSTILE_SECRET_KEY` | Server-only (`api/contact.ts`) | Validates Cloudflare Turnstile anti-spam tokens server-side. |
| `VITE_TURNSTILE_SITE_KEY` | Public client (`src/components/`) | Public Cloudflare Turnstile widget sitekey embedded in frontend forms. |
| `STRIPE_SECRET_KEY` | Server-only (`server.ts`, `api/stripe-webhook.ts`) | Stripe secret key (`sk_live_...` / `sk_test_...`) reserved for server-side Stripe SDK endpoints. |
| `STRIPE_WEBHOOK_SECRET` | Server-only (`api/stripe-webhook.ts`) | Stripe webhook signing secret (`whsec_...`) verifying `POST /api/stripe-webhook` events from Stripe before recording orders in Google Sheets. |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Public client (`src/`) | Public Stripe publishable key (`pk_live_...` / `pk_test_...`). |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` *(or `KV_REST_API_URL` / `KV_REST_API_TOKEN`)* | Server-only (`api/contact.ts`) | Distributed per-IP sliding-window rate limiter protecting `/api/contact`. |
| `SHOP_API_URL` | Server-only (`api/products.ts`, `api/stripe-webhook.ts`, `prerender.js`) | Optional server override pointing to the deployed Google Apps Script `/exec` URL. |

### B. Google Apps Script — Script Properties (Shop Checkout & Orders Backend)
Configured in **script.google.com → Hop Storm Shop Project → Project Settings (⚙) → Script Properties**:

| Property | Purpose |
|---|---|
| `STRIPE_SECRET_KEY` | Live Stripe secret key (`sk_live_...`) used by `doPost` (`action=checkout`) to create Stripe Checkout Sessions and by `doGet` (`action=verify`) to verify completed payments. |
| `OWNER_EMAIL` / `Impostazioni!email_titolare` | Owner notification email for new paid orders recorded in the `"Ordini"` Google Sheet tab. |

> **Important:** Shop checkout (`POST ?action=checkout`) and session verification (`GET ?action=verify`) run against the Google Apps Script backend, while Vercel hosts `/api/products`, `/api/contact`, and `/api/stripe-webhook` (which forwards verified `checkout.session.completed` / `checkout.session.async_payment_succeeded` events to `action=verify`, following Apps Script's `302` redirect cleanly). Keeping both Vercel env vars and Apps Script Script Properties in sync ensures consistent behavior across all endpoints.

### C. GitHub Actions Repository Secrets
Configured in **GitHub Repository → Settings → Secrets and variables → Actions**:

| Secret | Used By | Purpose |
|---|---|---|
| `RESEND_API_KEY` | `.github/workflows/uptime.yml` | Sends immediate failure alert emails if `/` or the Apps Script `action=products` endpoint goes down. |
| `UPTIME_ALERT_EMAIL` | `.github/workflows/uptime.yml` | Recipient email address(es) notified by the 30-minute uptime monitor. |
| `CONTACT_FROM` *(optional)* | `.github/workflows/uptime.yml` | Verified Resend sender override (defaults to `Hop Storm Monitor <noreply@hopstorm.it>`). |

---

## 2. Access Control (Least Privilege)

Access to production credentials is restricted to authorized personnel only, with Multi-Factor Authentication (MFA) enforced on every account:

| System | Authorized Roles | Access Scope |
|---|---|---|
| **GitHub Repository** | Repository Owner & Lead Maintainer | Protected `main` branch; PR CI checks (`npm ci`, `npm audit`, `check:dist`, Lighthouse CI) required before merge. |
| **Vercel Project** | Account Owner / Admin | Only Admins can view or modify `Production` Environment Variables. Contributors deploy PR previews without reading production secrets. |
| **Google Workspace / Sheet & Apps Script** | `HOPSTORM S.R.L.` Owner / Technical Admin | Only designated Editors of the Google Sheet and Apps Script project can read Script Properties or publish new `/exec` versions. |
| **Stripe Dashboard** | Business Owner (Administrator) / Technical Maintainer | Full API key management limited to Administrator; MFA mandatory. |
| **Resend Dashboard** | Business Owner / Technical Maintainer | Scoped API keys (`Sending access` restricted to `hopstorm.it` domain); DNS records (`SPF`, `DKIM`, `DMARC`) managed in Cloudflare. |
| **Cloudflare Dashboard** | Domain & Technical Admin | Controls DNS, SSL/TLS, and Cloudflare Turnstile keys. |
| **Cloudinary** | Business Owner / Media Maintainer | Upload & transformation access for product/hero assets (`res.cloudinary.com`). |

---

## 3. Key Rotation Procedures

Rotate keys immediately if team membership changes, a laptop/account is suspected compromised, or on a regular 90–180 day security cadence.

### A. Rotating Stripe API Keys (Zero-Downtime)
Because Stripe keys may be stored in **Google Apps Script (Script Properties)** and **Vercel (Environment Variables)**, rotate them in order before revoking the old key:

1. **Roll the Secret Key in Stripe:**
   - Sign in to **Stripe Dashboard → Developers → API keys**.
   - Click **Roll key** next to the live Secret key (`sk_live_...`).
   - Select an overlap expiration window (e.g., **24 hours**) so live checkouts continue succeeding during propagation.
   - Copy the newly generated `sk_live_...` value. (Note: publishable keys `pk_live_...` do not normally need rotation unless explicitly regenerated.)
2. **Update Google Apps Script:**
   - Open **script.google.com → Hop Storm Shop Project → Project Settings → Script Properties**.
   - Edit `STRIPE_SECRET_KEY`, paste the new `sk_live_...` key, and click **Save script properties**.
   - Test by opening `/shop`, adding an item, and confirming checkout redirects to `checkout.stripe.com`.
3. **Update Vercel Environment Variables:**
   - Go to **Vercel Dashboard → Project → Settings → Environment Variables**.
   - Update `STRIPE_SECRET_KEY` (and `VITE_STRIPE_PUBLISHABLE_KEY` if rotated) across **Production** and **Preview**.
   - Trigger a **Redeploy** on Production (`Deployments → Redeploy`) so serverless functions load the new value.
4. **Revoke Old Key & Audit:**
   - Once verified, return to **Stripe Dashboard → Developers → API keys** and immediately expire/revoke the previous key.
   - Review **Stripe Dashboard → Developers → Logs** to confirm no unexpected errors or unauthorized requests occurred.

### B. Rotating the Resend API Key (Zero-Downtime)
Resend is used by `/api/contact` on Vercel and by `.github/workflows/uptime.yml` on GitHub Actions.

1. **Create a Scoped Replacement Key:**
   - Sign in to **Resend Dashboard → API Keys → Create API Key**.
   - Name it clearly with the date (e.g. `hopstorm-prod-YYYY-MM`).
   - Set **Permission** to **Sending access** and restrict **Domain** to `hopstorm.it` (least privilege).
   - Copy the new `re_...` key.
2. **Update Vercel Environment Variables:**
   - Go to **Vercel Dashboard → Project → Settings → Environment Variables**.
   - Replace `RESEND_API_KEY` for **Production** (and **Preview** if applicable).
   - Trigger a **Production Redeploy** so the updated `RESEND_API_KEY` takes effect.
3. **Update GitHub Actions Secret:**
   - Go to **GitHub Repository → Settings → Secrets and variables → Actions**.
   - Update `RESEND_API_KEY` with the new key.
4. **Verify Delivery:**
   - Submit a test message through the contact form (`/#contatti`) and confirm receipt at `CONTACT_TO`.
   - Optionally trigger **Actions → Uptime Check → Run workflow** to verify monitoring access.
5. **Revoke Old Key:**
   - Return to **Resend Dashboard → API Keys** and delete the old `re_...` key.
   - Check **Resend → Logs** for any failed or unusual sends.

---

## 4. Incident Response & Vulnerability Reporting

- **Suspected secret leak in code/build:** Immediately revoke the exposed key in the provider dashboard (Stripe / Resend / Cloudflare / Upstash), rotate following Section 3, and purge affected CI artifacts if any.
- **Automated security alerts:** Pull requests automatically run `npm audit --audit-level=high`, `npm run check:dist` (no leaked emails or secrets in `dist/`), and Lighthouse CI quality checks. Dependabot opens weekly PRs for npm and GitHub Actions updates.
- **Reporting a security issue:** Contact **HOPSTORM S.R.L.** directly via `+39 349 197 3069` or Via Chiana 38, 00198 Roma (RM).
