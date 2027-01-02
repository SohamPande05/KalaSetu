# KalaSetu — Team Status, Contribution Log & Handoff Guide

> **Last verified commit:** `b06fdaa` (`main`)
> **Purpose of this document:** Give every team member a single, factual snapshot of **what KalaSetu is built for**, **what has been completed and by whom**, **what SQL/environment setup is required**, and **what candidate phases come next** (kept flexible as product priorities evolve).

---

## 1. What KalaSetu Is Built For

KalaSetu (*"Connecting handmade craft with the world"*) is a mobile-first marketplace and digitalization platform for Indian artisans and traditional makers. It turns photos and regional-language voice stories into structured, fair-priced craft listings while preserving the artisan's identity and story:

```text
Artisan Photos + Regional Voice Story (Sarvam Saaras)
  -> Multimodal Listing Draft (Gemini)
  -> Artisan Review, Edit & Cost-Based Fair Pricing
  -> Draft / Published Catalog (Supabase + Private Storage)
  -> Buyer Discovery & Unicode Search (/catalog)
  -> Direct Buyer-to-Artisan Inquiries
```

**Core product principles:**
- **Artisan-in-the-loop:** AI output is always a **draft** (`status = 'draft'`); nothing is auto-published without explicit artisan approval.
- **Privacy & RLS first:** Drafts, raw voice stories (`product-audio`), private phone numbers, and buyer–artisan inquiry threads are protected by Supabase Row Level Security (RLS).

---

## 2. Work Completed & Team Attribution

All entries below are verified from repository commit history (`git log`) on `main`.

### Milestone Timeline by Contributor

| Phase / Milestone | Contributor | Key Commits | What Was Delivered |
|---|---|---|---|
| **Foundation, Design System & Architecture Docs** | **Ashutosh Panchal** | `3059f20` → `a3f3cef` | Expo Router app skeleton, full Artisan Portal UI prototypes (`home`, `products/*`, `orders/*`, `inquiries/*`, `profile`), design tokens (`src/constants/colors.ts`), and planning docs (`docs/01`–`docs/16`). |
| **Step 1 & Backend AI Scaffold** | **Soham Pande** | `8d93794` | FastAPI backend (`backend/`), Supabase JWT verification (`backend/app/auth.py`), Sarvam + Gemini draft pipeline (`providers.py`), `plan.md`, and `supabase/sql-editor/step-1-hardening.sql`. |
| **Step 3 — Supabase Sign-Up & Onboarding** | **Soham Pande** | `a1dcbc8` | `auth.users` insert trigger + RLS protections (`step-3-profile-onboarding.sql`), shared auth form (`email-password-auth-form.tsx`), and `artisan-registration.tsx` lookup wiring (`categories`, `regions`). |
| **Step 4 — Real Photo & Voice Capture** | **Soham Pande** | `6ea80cd` | Replaced simulated media with real `expo-image-picker` (≤4 images, ≤10 MB) and `expo-audio` recording/playback/retake (`src/lib/product-media.ts`, `add.tsx`, `voice-record.tsx`, `step-4-product-media.sql`). |
| **Expo SDK 58, Google OAuth & Customer Account** | **Ashutosh Panchal** | `fb8ffda` | Upgraded app to Expo SDK 58, wired Google OAuth (`signInWithOAuth` + `expo-web-browser`), added `src/app/customer-account.tsx`, and fixed Android splash-screen hide (`_layout.tsx`). |
| **Docker, Node 26 Lock & CI** | **Soham Pande** | `df29fee` → `3ea0b08` | Added `backend/Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml` (Node 26 + Python pytest), `.nvmrc`, `.gitattributes`, and `.env.example`. |
| **Step 5 — Live AI Digitalization Wiring** | **Soham Pande** | `59856f8`, `066b88a` | Connected `ai-processing.tsx` and `voice-record.tsx` to FastAPI `POST /api/v1/products/digitalize` via `src/lib/digitalize.ts`, plus CORS & expanded `backend/tests/test_api.py`. |
| **Step 6 & Step 7 — Product Persistence & Fair Pricing Baseline** | **Soham Pande** | `97c7938` | Implemented draft-first Postgres + private Storage uploads (`src/lib/products.ts`, `step-6-product-persistence.sql`), signed URLs for images/audio, explainable cost-based fair pricing (`src/lib/pricing.ts`, `docs/pricing-data-schema.md`), and live `review.tsx`, `price-recommendation.tsx`, `products/index.tsx`, `products/[id].tsx`. |
| **Step 8 — Buyer Discovery & Unicode Search** | **Soham Pande** | `5c0444c` | Built public buyer catalog (`src/app/catalog/index.tsx`, `src/app/catalog/[id].tsx`, `src/lib/catalog.ts`), category/state filters, English & Indic script search with match reasons, and `step-8-buyer-discovery.sql`. |
| **Step 9 — Buyer Inquiries & Artisan Inbox** | **Soham Pande** | `f4c3672` | Built participant-only buyer↔artisan messaging (`src/lib/inquiries.ts`, `(artisan)/messages.tsx`, `(artisan)/inquiries/[id].tsx`, `customer-account.tsx` "My Inquiries", `step-9-inquiries.sql`). |
| **Live Artisan Onboarding, Craft Passport & Android/Web Fixes** | **Ashutosh Panchal** | `92db5d2` | Editable name/phone & `avatars` photo upload in `artisan-registration.tsx`, live Supabase Craft Passport (`(artisan)/profile.tsx`), live Artisan Home (`(artisan)/home.tsx`), `(artisan)/_layout.tsx` route guard, `app.json` Android package, and Expo SDK 58 `FormData` `arrayBuffer` fix in `digitalize.ts`. |
| **Auth Recovery, Hardening & Local Web Fixes** | **Ashutosh Panchal** | `7a0bb89`, `57fe8ab`, `b06fdaa` | Added Forgot Password & `PASSWORD_RECOVERY` UI (`src/lib/auth-helpers.ts`, `email-password-auth-form.tsx`, `auth-helpers.test.mjs`), role-mismatch local sign-out, repeated signup & phone-duplicate error handling, Expo Web `"output": "single"`, and `localhost` FastAPI routing. |

---

## 3. Current Feature & Screen Status

| Area | Status | Key Files |
|---|---|---|
| **Auth (Email, Google OAuth, Forgot Password)** | **Working** | `src/components/email-password-auth-form.tsx`, `src/lib/auth-helpers.ts`, `src/lib/supabase.ts` |
| **Artisan Onboarding & Craft Passport** | **Working** | `src/app/(auth)/artisan-registration.tsx`, `src/app/(artisan)/profile.tsx`, `src/app/(artisan)/home.tsx`, `src/app/(artisan)/_layout.tsx` |
| **Media Capture + AI Digitalization (Sarvam + Gemini)** | **Working** | `src/app/(artisan)/products/add.tsx`, `voice-record.tsx`, `ai-processing.tsx`, `src/lib/digitalize.ts`, `backend/app/*` |
| **Product Review, Cost-Based Pricing & Persistence** | **Working** | `src/app/(artisan)/products/review.tsx`, `price-recommendation.tsx`, `index.tsx`, `[id].tsx`, `src/lib/products.ts`, `src/lib/pricing.ts` |
| **Buyer Catalog & Unicode Search** | **Working** | `src/app/catalog/index.tsx`, `src/app/catalog/[id].tsx`, `src/lib/catalog.ts` |
| **Buyer Inquiries & Artisan Inbox** | **Working** | `src/app/customer-account.tsx`, `src/app/(artisan)/messages.tsx`, `src/app/(artisan)/inquiries/[id].tsx`, `src/lib/inquiries.ts` |
| **Quotes & Voice Replies** | **UI Prototype** | `src/app/(artisan)/inquiries/create-quote.tsx`, `quote-sent.tsx`, `voice-reply.tsx` |
| **Orders & Fulfillment** | **UI Prototype** | `src/app/(artisan)/orders.tsx`, `orders/[id].tsx`, `prepare.tsx`, `shipped.tsx`, `completed.tsx` |

*(Note: An experimental XGBoost pricing prototype trained on synthetic seed data is stored separately on Ashutosh's local `local-artisan-auth-xgb` branch; `main` intentionally keeps ML pricing deferred per `plan.md` Step 7 until real consented market data exists.)*

---

## 4. Database & Environment Baseline (For Any Teammate Setting Up)

### Supabase SQL Patches (Run in Order)
1. Base tables from `docs/07-database-design.md` (`profiles`, `categories`, `regions`, `artisans`, `products`, `product_images`, `inquiries`, `favorites`) + seed rows for `categories` & `regions`.
2. `supabase/sql-editor/step-1-hardening.sql`
3. `supabase/sql-editor/step-3-profile-onboarding.sql`
4. `supabase/sql-editor/step-4-product-media.sql`
5. `supabase/sql-editor/step-6-product-persistence.sql`
6. `supabase/sql-editor/step-8-buyer-discovery.sql`
7. `supabase/sql-editor/step-9-inquiries.sql`
8. Additional live project additions:
   - `avatars` public-read / owner-write Storage bucket for artisan profile photos.
   - `public.claim_initial_artisan_role()` RPC for new Google OAuth artisan sign-ins.
   - Extra `public.products` AI/pricing columns (`title_native`, `craft_story`, `voice_transcript`, `detected_language`, `technique`, `dimensions`, `care_instructions`, `recommended_price`, `final_price`).

### Required Local Env Vars (Never Commit `.env`)
- **Root `.env`** (see `.env.example`): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_ENABLE_SIGN_UP=true`, `EXPO_PUBLIC_API_URL`.
- **`backend/.env`** (see `backend/.env.example`): `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SARVAM_API_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`.

---

## 5. Candidate Next Phases (Living Backlog — Subject to Change)

Because real-world priorities may evolve, treat these as **modular next steps** rather than a rigid lock-in:

1. **Near-Term Buyer & Location Polish:**
   - District / "Around areas" filtering in `/catalog` (regions are already fetched by `listCatalogFilters()`).
   - Public buyer-facing Artisan Craft Passport route (`/artisan/[id]`) hiding private phone/email.
   - Saved Favorites wired to the existing `public.favorites` table.
2. **Rich Messaging & Quotes:**
   - Multi-turn Realtime chat (`inquiry_messages`) and wiring `create-quote.tsx` / `voice-reply.tsx`.
3. **Orders & Fulfillment:**
   - `public.orders` table + RLS and wiring `orders/*` screens to live database state.
4. **Search & Notifications:**
   - Multilingual `pgvector` semantic search once catalog volume grows, plus inquiry/reply notifications.
5. **Step 10 — Production Readiness:**
   - Replace `AsyncStorage` with `expo-secure-store`, rotate dev keys, configure HTTPS backend hosting + EAS Android builds, and enable Supabase leaked-password protection.

---

## 6. How We Keep This Up to Date (Team Workflow)

1. **Update this doc in the same PR** whenever a milestone/phase finishes (record: *what changed, who owned it, SQL/env changes, and verification run*).
2. **Use feature branches + PRs** (`feat/...`, `fix/...`) with a short handoff summary instead of pushing large unreviewed batches directly to `main`.
3. **Keep SQL reproducible:** Export any Supabase Dashboard SQL changes into `supabase/sql-editor/` (or `supabase/migrations/` if adopting Supabase CLI) in the same PR as the app code that depends on them.
4. **Track shifting ideas in Issues / Project Boards, not stale checklists:** Keep future ideas on a GitHub Project board and record *finalized* architectural pivots in `docs/16-decision-log.md`.
