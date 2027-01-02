# KalaSetu

> **Connecting handmade craft with the world.**

KalaSetu is a mobile-first platform designed to connect Indian artisans and traditional makers with customers while preserving and showcasing India's handmade craft heritage.

## ✨ Overview

KalaSetu aims to help artisans:

- Create and manage a digital craft profile
- Showcase handmade products
- Reach customers beyond their local market
- Receive and respond to buyer inquiries
- Manage orders and earnings
- Get useful AI-powered insights
- Preserve the identity and story behind traditional crafts

The application focuses on **simplicity, accessibility, cultural identity, and mobile-first UX**.

## 🚀 Tech Stack

*   **Framework:** [React Native](https://reactnative.dev/) & [Expo](https://expo.dev/)
*   **Routing:** Expo Router (File-based route groups: `(artisan)`, `(auth)`)
*   **Image Caching:** `expo-image`
*   **Media capture:** `expo-image-picker` and `expo-audio` (Expo SDK 57)
*   **Icons:** `@expo/vector-icons` (MaterialCommunityIcons)
*   **Design System:** Custom tokenized palette & typography rooted in Indian craftsmanship

---

## 🎨 Design Language

KalaSetu uses a warm, handcrafted visual identity inspired by Indian craft traditions.

### Color Palette

| Purpose | Color |
|---|---|
| Background | `#FFF8F5` |
| Primary Terracotta | `#9F3C16` |
| Dark Terracotta | `#7F2500` |
| Text | `#251911` |
| Secondary Text | `#57423B` |
| Border | `#DEC0B7` |
| Sage Green | `#3F665C` |
| Soft Sage | `#BEE9DC` |

### Visual Principles

- Warm cream backgrounds
- Terracotta primary actions
- Sage green secondary and positive states
- Soft organic shadows
- Rounded, touch-friendly controls
- Subtle Indian craft-inspired motifs
- Serif/display typography for major headings
- Clean sans-serif interface typography

> **Modern digital platform rooted in Indian craftsmanship.**

---

## 📱 Current Screens & Flows

### 🏠 Artisan Portal
- **Dashboard (`home.tsx`):** Metrics overview, AI insight banner, quick actions, recent activity feed.
- **Product Management (`products/`):** Full catalogue, step-by-step AI voice product creation (`add.tsx`, `voice-record.tsx`, `ai-processing.tsx`, `review.tsx`, `price-recommendation.tsx`, `success.tsx`), and product detail view.
- **Orders (`orders/`):** Order fulfillment lifecycle (`prepare.tsx`, `shipped.tsx`, `completed.tsx`, `[id].tsx`).
- **Inquiries & Quotes (`inquiries/`):** Buyer inquiries, voice responses (`voice-reply.tsx`), and formal quote generation (`create-quote.tsx`, `quote-sent.tsx`).
- **Artisan Profile (`profile.tsx`):** Craft passport, verification badges, story, and settings.

### 🔐 Authentication Flow
- **Artisan & Customer Login:** Email/password sign-in and account creation using Supabase Auth. Registration creates only customer or artisan accounts; Google and phone OTP are deferred.
- **Profile trigger setup:** Before enabling account creation, review and run [`step-3-profile-onboarding.sql`](./supabase/sql-editor/step-3-profile-onboarding.sql) in the Supabase SQL Editor. It creates profiles for new Auth users, backfills missing profiles, and installs the related role/RLS protections. The patch has not been applied to the live project by this repository change. Sign-up stays hidden until `EXPO_PUBLIC_ENABLE_SIGN_UP=true` is set in the app environment after the SQL succeeds.
- **Artisan Registration:** After sign-in, artisans without an artisan row are sent to onboarding. The form reads name/phone from `public.profiles`, loads craft categories and regions, and creates the user's `public.artisans` row. Ensure both lookup tables contain data before testing.
- **Passport Creation:** Animated handcrafted loading sequence.

The Expo app reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the repository-root `.env` file. Set `EXPO_PUBLIC_ENABLE_SIGN_UP=true` only after applying the Step 3 SQL patch. Use only the publishable key in the app; never put a Supabase secret/service-role key there. Native sessions currently use AsyncStorage, which is not encrypted at rest; replace it with secure storage before production.

---

## 📷 Product Media Capture

The artisan flow captures up to four JPEG, PNG, or WebP photos (10 MB each) and a product voice story (MP4/WebM, up to 2 minutes and 10 MB). The voice story can be played back or retaken. Media is kept in local app/browser storage while the draft screens are open; it is not uploaded or saved to a product yet. Abandoned files currently rely on app/browser cache cleanup; explicit cleanup and durable persistence are pending. AI generation and listing persistence are not connected in this flow.

[`step-4-product-media.sql`](./supabase/sql-editor/step-4-product-media.sql) is a proposed, incremental SQL Editor patch for private image/audio buckets, 10 MB bucket limits, owner-folder access policies, and `products.voice_story_path`. It has not been applied to Supabase. Review existing bucket settings and `storage.objects` policies before running it; the patch intentionally fails rather than changing mismatched existing bucket settings.

---

## 🧩 Backend (Initial AI Product-Digitalization API)

The FastAPI AI service lives in `backend/`; Supabase is the identity and database source of truth. The AI endpoint verifies each Supabase access token, accepts an image and voice recording, transcribes the audio with Sarvam Saaras, and returns a structured product draft from Gemini for the artisan to review. It does not save or publish drafts yet, and the Expo capture flow does not call it yet.

Run it from PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Add the Supabase project URL/public key and provider API keys to backend\.env
uvicorn app.main:app --reload
```

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SARVAM_API_KEY`, and `GEMINI_API_KEY` in `backend\.env`. The API is available at `http://127.0.0.1:8000`; interactive docs are at `/docs`. `GET /health` checks service availability, and authenticated `POST /api/v1/products/digitalize` accepts multipart fields `image`, `audio`, and optional `language_code` (for example `mr-IN`). Send the Supabase access token as `Authorization: Bearer <token>`. The Expo capture flow does not call this endpoint yet.

Run backend tests from `backend/` with `pytest`.

---

## 🧭 User Flow

```text
KalaSetu Home
     │
     ├── Continue as Artisan
     │          │
     │          ▼
     │    Artisan Login
     │          │
     │          ├── Sign in with email/password
     │          │
     │          └── Create account with email/password (after applying the SQL patch)
     │                     │
     │                     ▼
     │              Artisan Registration (creates the artisan row)
     │                     │
     │                     ▼
     │              Artisan Portal (Home · Products · Orders · Inquiries · Profile)
     │
     └── Continue as Customer
                │
                ▼
          Customer Experience
```

---

## 🤝 Team Contributions & Live Project Status

> **Last updated at commit:** `b06fdaa` (`main`) • Full handoff details: [`docs/17-project-status-and-handoff.md`](./docs/17-project-status-and-handoff.md)

### Visual Build Map (Who Built What)

```mermaid
flowchart LR
    A["1. App UI & Architecture Docs<br/>(Ashutosh Panchal)"] --> B["2. Supabase Auth, Backend & Media<br/>(Soham Pande)"]
    B --> C["3. SDK 58, Google OAuth & Customer Flow<br/>(Ashutosh Panchal)"]
    C --> D["4. Docker, CI & Steps 5-9 Pipeline<br/>(Soham Pande)"]
    D --> E["5. Live Passport, Auth Recovery & Fixes<br/>(Ashutosh Panchal)"]
```

### Completed Work by Team Member

| Area | Status | Built By | Key Deliverables |
|---|---|---|---|
| **App UI, Design System & Docs (`docs/01`–`16`)** | 🟢 Done | **Ashutosh Panchal** | Expo Router screens, Craft design palette, architecture, DB, API & security specs |
| **FastAPI AI Backend & SQL Hardening** | 🟢 Done | **Soham Pande** | `backend/` JWT auth, Sarvam + Gemini draft pipeline, `step-1` / `step-3` / `step-4` SQL patches |
| **Real Photo & Voice Capture** | 🟢 Done | **Soham Pande** | `expo-image-picker` (≤4 photos) & `expo-audio` playback/retake (`add.tsx`, `voice-record.tsx`) |
| **Email Auth, Google OAuth & Password Recovery** | 🟢 Done | **Soham Pande** & **Ashutosh Panchal** | Email/password signup + Brevo confirmation, Google OAuth, Forgot Password (`auth-helpers.ts`), role-mismatch sign-out |
| **Artisan Onboarding, Craft Passport & Home** | 🟢 Done | **Ashutosh Panchal** | Editable name/phone + `avatars` upload, live Supabase `profile.tsx` & `home.tsx`, `(artisan)/_layout.tsx` guard |
| **Docker, Node 26 Lock & GitHub Actions CI** | 🟢 Done | **Soham Pande** | `backend/Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml` (`tsc` + `pytest`) |
| **AI Listing, Persistence & Fair Pricing (Steps 5–7)** | 🟢 Done | **Soham Pande** | `digitalize.ts`, `products.ts` (draft-first + signed URLs), `pricing.ts` cost-based baseline, `step-6` SQL |
| **Buyer Catalog & Unicode Search (Step 8)** | 🟢 Done | **Soham Pande** | `/catalog` & `/catalog/[id]`, category/state filters, English & Indic search, `step-8` SQL |
| **Buyer Inquiries & Artisan Inbox (Step 9)** | 🟢 Done | **Soham Pande** | `inquiries.ts`, `messages.tsx`, `inquiries/[id].tsx`, `customer-account.tsx` ("My Inquiries"), `step-9` SQL |
| **Web SSR / Android `FormData` Fixes** | 🟢 Done | **Ashutosh Panchal** | `app.json` (`"output": "single"`, Android package), native `arrayBuffer` upload & `localhost` routing |
| **Quotes & Orders Fulfillment Screens** | 🟡 Prototype | **Ashutosh Panchal** | UI screens built (`inquiries/create-quote.tsx`, `orders/*`); Supabase wiring pending |

### 🔄 Team Sync Rule (Update Before Pushing)

Every contributor updating `main` should append/update their row above and note any new SQL or `.env` changes in [`docs/17-project-status-and-handoff.md`](./docs/17-project-status-and-handoff.md) so the next teammate pulling `main` sees the exact state immediately.

