# KalaSetu — Production Readiness, Deployment & Rollback Plan

> **Scope:** Operational checklist, security controls, retention rules, and rollback steps for **Step 10** of [`plan.md`](../plan.md).

---

## 1. Environments & Secret Management

Maintain three separate environments — **never share production keys with local dev**:

| Environment | Expo Build Profile (`eas.json`) | FastAPI Backend | Supabase Project |
|---|---|---|---|
| **Development** | `development` | Local Docker (`docker compose up`) | Dev project |
| **Staging / Preview** | `preview` (internal APK / preview URL) | Staging HTTPS container | Staging project |
| **Production** | `production` (Play Store AAB / prod web) | Production HTTPS container | Production project |

### Rules for Secrets
- Configure **Expo public variables** (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_ENABLE_SIGN_UP`, `EXPO_PUBLIC_API_URL`) in **EAS Environments** (per profile). Never place a Supabase `service_role` key, `SARVAM_API_KEY`, or `GEMINI_API_KEY` in Expo.
- Configure **FastAPI secrets** (`ENVIRONMENT=production`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SARVAM_API_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `CORS_ALLOWED_ORIGINS`, `RATE_LIMIT_REQUESTS`, `RATE_LIMIT_WINDOW_SECONDS`, `PROVIDER_TIMEOUT_SECONDS`) in your host's secret manager (Render / Railway / Fly.io / Cloud Run).
- CI automatically fails if `.env`, `backend/.env`, or `env` is tracked in Git.
- Rotate any API key immediately if it is ever pasted into chat or committed to Git.

---

## 2. Backend Safeguards Implemented (`backend/`)

- **Per-user sliding-window rate limiter** (`backend/app/rate_limit.py`) on `POST /api/v1/products/digitalize` returning `429 Too Many Requests` + `Retry-After` (default: 10 requests / 60s per authenticated user).
  - *Scaling note:* Replace the in-memory limiter with Redis or an API gateway before running multiple replicas.
- **Security headers & safe access logs** (`backend/app/main.py`):
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Cache-Control: no-store` on `/api/*`.
  - Logs only `METHOD PATH -> STATUS (duration_ms)` — never tokens, headers, audio, images, or transcripts.
- **Readiness probe:** `GET /health` (liveness) and `GET /health/ready` (config booleans only — never secret values).
- **Configurable provider timeout:** `PROVIDER_TIMEOUT_SECONDS` (default `60s`) applied to Sarvam transcription requests.
- **CORS production guard:** Logs a warning if `CORS_ALLOWED_ORIGINS` contains `*` when `ENVIRONMENT=production`.

---

## 3. Pre-Launch Checklist (Manual Verification Required)

### Security & Auth
- [ ] Replace `AsyncStorage` native session storage in `src/lib/supabase.ts` with **`expo-secure-store`** (requires a new native EAS build).
- [ ] Rotate all API keys used during development before public launch.
- [ ] Enable **Confirm email** in Supabase Auth + configure a custom SMTP provider (e.g., Resend or Brevo).
- [ ] Enable Supabase **leaked-password protection**.
- [ ] Restrict `CORS_ALLOWED_ORIGINS` in production to exact HTTPS app origins (no `*`).
- [ ] Verify Google OAuth redirect URLs include only production web/app schemes (remove `localhost` from production).

### Database & Storage (Supabase)
- [ ] Confirm all SQL patches (`step-1` → `step-3` → `step-4` → `step-6` → `step-8` → `step-9`) and live additions (`avatars` bucket, `claim_initial_artisan_role`, extra product columns) are applied cleanly on staging & production.
- [ ] Verify cross-user isolation tests:
  - Buyer cannot read another user's drafts, `product-audio`, or inquiries.
  - Non-participants cannot read or reply to inquiries.
  - Users cannot self-assign `admin`, `is_verified`, or `gi_tag_status`.
- [ ] Enable automated **daily Postgres backups** (and PITR on production tier if available).
- [ ] Document and test restoring a backup to a fresh project.

### Quality & Device QA Matrix
- [ ] **GitHub Actions CI** green on `main` (add `npm run lint` once ESLint is configured locally).
- [ ] End-to-end manual test on **Android** (physical device), **iOS** (if targeted), and **Web/Chrome**:
  - Sign up / sign in / forgot password / role mismatch sign-out
  - Artisan onboarding + profile avatar upload
  - Photo capture/library (≤4 files, ≤10 MB) + voice record/playback/retake (≤2 min, ≤10 MB)
  - Live Sarvam + Gemini draft generation + error/retry path
  - Review/edit → cost-based fair pricing → save draft → reload → explicit publish
  - Buyer catalog search (English + Indic scripts) + filters → inquiry send → artisan read/reply → buyer sees reply

### Monitoring & Cost Controls
- [ ] Configure uptime monitoring against `GET /health` and `GET /health/ready`.
- [ ] Set monthly billing budgets & alerts in **Google AI Studio / GCP (Gemini)**, **Sarvam AI**, and **Supabase**.
- [ ] Review backend logs weekly for elevated `429`, `502`, or `503` rates.

---

## 4. Deployment Procedure

### FastAPI Backend (`backend/Dockerfile`)
1. Push the release tag/commit to `main` and confirm CI is green.
2. Deploy `backend/Dockerfile` to Render, Railway, Fly.io, or Cloud Run with production env vars.
3. Verify:
   - `GET https://<api-host>/health` → `{"status":"ok"}`
   - `GET https://<api-host>/health/ready` → `{"status":"ready", ...}`

### Expo App (`eas.json`)
1. Set `EXPO_PUBLIC_*` env vars in EAS Environments for `preview` and `production`.
2. Build staging APK and run QA:
   ```powershell
   eas build --platform android --profile preview
   ```
3. Build production bundle:
   ```powershell
   eas build --platform android --profile production
   ```

---

## 5. Rollback Plan

| Component | Rollback Action | Recovery Target |
|---|---|---|
| **FastAPI Backend** | Re-deploy previous known-good container image tag in host dashboard and re-check `/health/ready`. | < 5 minutes |
| **Expo Mobile App** | Pause store rollout or publish rollback JS update / re-submit previous verified build. | Minutes (OTA) / Store review (native) |
| **Supabase Schema / RLS** | Prefer **forward-fix SQL patch** (idempotent `begin; ... commit;`). For destructive errors, restore from latest automated Postgres backup into a recovery project and switch traffic after verification. | 15–60 minutes |
| **Compromised Secret** | Immediately revoke/regenerate the key in Supabase/Sarvam/Gemini, update host env vars, and restart the container. | < 10 minutes |

---

## 6. Data Retention & Deletion Policy

- **Abandoned local media:** Kept only in app/browser cache until saved or discarded; cleaned up on unmount where possible and by OS cache reclamation.
- **Product voice stories (`product-audio`):** Private, owner-only. Retained while the product exists; deleted from Storage when the artisan deletes the product (best-effort cleanup in `src/lib/products.ts`).
- **Product images (`product-images`):** Private for drafts; readable only via active-listing policy when published. Deleted when the product is deleted.
- **Inquiries & replies (`public.inquiries`):** Participant-only; retained for order/negotiation history until account deletion or retention cleanup policy is triggered.
- **Account deletion requests:** Delete the user's Storage folders (`<uid>/...`), products/inquiries per legal retention needs, artisan/profile rows, and finally `auth.users` record.
