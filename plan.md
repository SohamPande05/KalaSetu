# KalaSetu Implementation Plan

## Goal

Build KalaSetu's artisan digitalization and market-linkage workflow around the existing Expo UI:

**Artisan image + regional-language voice -> AI-generated product draft -> artisan review -> approved catalog listing -> buyer discovery and matching.**

## Agreed stack and constraints

- **Mobile app:** React Native + Expo Router + TypeScript.
- **Identity, relational data, and product media:** Supabase Auth, Postgres, and Storage with Row Level Security (RLS).
- **AI orchestration:** FastAPI/Python. Keep Sarvam and Gemini credentials on the server.
- **Speech recognition:** Sarvam Saaras.
- **Image and transcript understanding / draft generation:** Gemini, using the configured model setting.
- **Pricing:** Start with a transparent cost-based baseline. Train/use XGBoost only when there is enough representative, consented market data to validate it.
- **Search:** Start with basic catalog search; add embeddings and pgvector after product data and buyer discovery exist.
- **User control:** AI output is a draft. An artisan reviews and explicitly approves a listing before it becomes public.
- **Review gates:** Finish one step, present its implementation and test results, then stop for user review. Do not start the next step until the user approves.

## Current baseline

- The Expo screens are primarily UI prototypes. Product photo selection and voice recording are simulated and do not yet provide real media files.
- The repo has an initial `backend/` FastAPI scaffold for health checks, Supabase token verification, and the Sarvam-to-Gemini draft pipeline.
- Backend tests passed when run from `backend/`; live Supabase, Sarvam, and Gemini calls have not been verified.
- The live Supabase project has been created from `docs/07-database-design.md`. RLS is enabled. The user reports that draft creation and sensitive-field protections are in place; verify these against the live policies before relying on them.
- The project has no Supabase CLI setup or migration directory. Use reviewed, versioned SQL Editor patches against the existing database; do not recreate its live tables. A full local-reset baseline remains pending until schema pull tooling is available.
- Email authentication was reported enabled. The chosen first login method is email/password. Google and phone OTP are deferred.
- Profile creation will use an `auth.users` insert trigger. The trigger must allow only customer/artisan roles and never trust client metadata for admin privileges.
- Check the existing worktree before editing. Preserve the current changes in `.gitignore`, `README.md`, and `backend/`.

## Steps

### 1. Baseline, schema, and access-policy readiness

**Work**

- Inspect the live schema against `docs/07-database-design.md`, including enum values, foreign keys, defaults, and indexes.
- Capture the existing schema in a reproducible migration baseline without re-creating or overwriting live tables. If CLI access is unavailable, prepare a versioned, incremental SQL Editor patch and clearly record that a full local-reset baseline remains pending.
- `supabase/sql-editor/step-1-hardening.sql` is an unapplied draft for the existing schema, not an empty-database baseline. Some of its changes overlap protections the user reports as already applied; do not run it wholesale. Compare each remaining statement with the current live database before proposing a patch.
- Recheck the previously identified role, verification, product-status, and favorites constraints against the current live schema; change only verified gaps.
- Verify grants as well as RLS policies; check public product/image visibility and the `private.is_admin()` function.
- Keep the selected profile strategy documented: an `auth.users` insert trigger, implemented in Step 3.
- Do not add a service-role key to the mobile app.

**Done when**

- The current live schema and verified policy state are documented; a clean local database baseline remains pending.
- Policy checks prove a user can access their own permitted rows but not another user's private rows.
- New products default to draft, and users cannot self-assign admin or verification privileges.
- Supabase policy tests or equivalent SQL checks pass.

**Review gate:** Show the migration diff, policy summary, and test output. Wait for approval.

### 2. Expo Supabase client and email/password sign-in

**Work**

- Confirm the root `.env` uses `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; never expose a secret key.
- Install only missing Expo-compatible Supabase/session dependencies.
- Add one shared Supabase client with persistent native sessions and token refresh.
- Connect the existing login screens to email/password sign-in and surface validation, network, and Supabase errors.
- Persist and refresh native sessions. Keep account creation disabled until Step 3 installs the profile trigger, avoiding Auth users without corresponding profiles.
- Keep Google and phone OTP out of this step.

**Done when**

- An existing Supabase Auth user can sign in, and the session is persisted by the shared client.
- Auth errors are surfaced to the user; no secrets are committed.
- TypeScript checks pass.

**Review gate:** Demonstrate the auth flow and show test/type-check output. Wait for approval.

### 3. Profile and artisan onboarding

**Implementation status:** App-side sign-up and artisan onboarding are implemented, and the SQL Editor patch is prepared. This step remains pending until the patch is reviewed/applied in Supabase and live registration/RLS behavior is verified.

**Work**

- Install the selected `auth.users` insert trigger through a reviewed SQL Editor patch, creating a profile tied to the new user's UUID.
- Backfill any Auth users created before the trigger without promoting anyone to admin.
- Create the artisan row only for an artisan account and enforce ownership through RLS.
- Enable email/password sign-up only after the trigger is installed; validate role metadata so only customer/artisan accounts can be created.
- Connect the registration form to the actual profile/artisan fields and lookup data.
- Ensure role assignment cannot be changed through an unrestricted profile update.

**Done when**

- Customer and artisan registrations create the correct related rows, and existing users can recover through the backfill.
- Failed profile creation is visible and recoverable; no success-shaped fallback is shown.
- Cross-user profile and artisan access is denied by RLS.

**Review gate:** Demonstrate both role paths and authorization tests. Wait for approval.

### 4. Product media capture and Storage

**Implementation status:** Real local image capture/selection and audio record/playback/retake are implemented. The media handoff reaches the review prototype, but no upload or product persistence occurs. A private Storage SQL Editor patch is prepared and remains unapplied; the Step 4 review gate is pending.

**Work**

- Replace simulated photo selection with real image capture/picking.
- Replace the simulated recording timer with real audio recording and a usable review/retake flow.
- Use Expo ImagePicker/Audio on Web/Chrome and Android. Limit images to four JPEG/PNG/WebP files up to 10 MB each; limit retained product audio to MP4/WebM, 2 minutes, and 10 MB.
- Retain the voice story with its product in private Storage, readable only by its artisan. Keep product images private until public listing access is reviewed.
- Use object paths under `<artisan-uuid>/<product-id>/...`; never treat a private audio object path as a public URL.
- Prepare an incremental SQL Editor patch for bucket settings, owner-folder Storage policies, and a nullable product audio path. Do not apply it without checking the existing live Storage configuration.
- Keep media local until a later product-save step; document that abandoned local files currently rely on platform cache cleanup.

**Done when**

- The app supplies local image and audio files with supported MIME types; malformed and oversized media is rejected.
- The reviewed Storage patch enforces private buckets, size/type limits, and owner-folder access without changing mismatched existing buckets.
- Media lifecycle and the remaining local-cache cleanup/persistence work are documented.

**Review gate:** Test on the agreed target platform(s), show Storage policies and results, then wait for approval.

### 5. AI digitalization API and Expo integration

**Work**

- Align FastAPI configuration with the Supabase publishable key and verify Supabase access tokens server-side.
- Keep Sarvam/Gemini calls server-side; validate upload size, content type, image content, language, and provider responses.
- Use Sarvam Saaras transcription followed by Gemini structured draft generation.
- Connect the Expo capture flow to the endpoint and pass the current user's access token.
- Show loading, retryable failures, and provider errors without silently fabricating a draft.

**Done when**

- Authenticated requests return the documented draft schema; unauthenticated requests are denied.
- Provider calls are covered by mocked tests; no real user media or credentials are logged.
- A development end-to-end request works with configured provider credentials.

**Review gate:** Review the API contract, privacy/error behavior, and end-to-end result. Wait for approval.

### 6. Artisan review and approved product persistence

**Work**

- Replace hard-coded review values with the AI draft and allow artisan edits.
- Save reviewed listings as drafts through the user's Supabase session and RLS.
- Upload/link product images and preserve the selected cover image.
- Publish only on explicit artisan action; ensure public queries return active listings only.

**Done when**

- AI output remains editable and is never published automatically.
- Drafts are owner-only; approved products and their images are public only as intended.
- Product and image writes survive app restart and pass ownership tests.

**Review gate:** Demonstrate create/edit/save/publish and access-denial cases. Wait for approval.

### 7. Fair pricing

**Work**

- Implement a transparent initial cost-based estimate using artisan-provided material, labor, and packaging/logistics inputs.
- Show the recommendation as guidance, allow manual adjustment, and record the artisan-approved price.
- Collect suitable historical price/sales data with consent and documented feature definitions.
- Evaluate an XGBoost model only after data is sufficient; compare it to a baseline and expose uncertainty.

**Done when**

- The initial estimate is explainable and cannot override the artisan's chosen price.
- Any later ML model has a measured evaluation against a baseline and a safe fallback.

**Review gate:** Review pricing assumptions and validation results. Wait for approval before enabling model-backed prices.

### 8. Buyer discovery, semantic search, and matching

**Work**

- Build a buyer-facing catalog from active products, with category/region filters and ordinary text search.
- Add multilingual embeddings and pgvector search only after product text, language, and visibility rules are stable.
- Add buyer requirement matching with explicit relevance explanations and privacy-safe query handling.

**Done when**

- Draft/private listings never appear in search results.
- Search results are tested with representative English and regional-language queries.
- Matching is advisory and does not expose private artisan or buyer information.

**Review gate:** Review the catalog, search behavior, and privacy rules. Wait for approval.

### 9. Inquiries and market linkage

**Work**

- Connect buyer inquiries to products/artisans and the existing artisan inbox.
- Enforce participant-only read access and appropriate sender/recipient updates.
- Add notifications only after the core inquiry flow and notification permissions are agreed.

**Done when**

- A buyer can contact an artisan about a public listing and only participants can read the inquiry.
- The artisan can respond without changing protected ownership or identity fields.

**Review gate:** Demonstrate both sides of the inquiry flow and RLS checks. Wait for approval.

### 10. Production readiness

**Work**

- Add deployment configuration for Expo and FastAPI, separate development/staging/production environments, and secret management.
- Add request limits, provider timeouts, safe logs, monitoring, and documented data retention/deletion.
- Review accessibility, localization, device behavior, backup/recovery, and cost controls.
- Add CI for linting, type checks, backend tests, migration checks, and policy tests.

**Done when**

- A deployment checklist and rollback plan exist.
- CI passes and production secrets are configured outside the repository.
- Manual testing is complete on the agreed devices and environments.

**Review gate:** Review deployment evidence and outstanding risks before any production launch.

## Explicitly deferred

- Google sign-in and phone OTP until separately planned.
- Payments, escrow, logistics integrations, autonomous negotiation, and demand forecasting.
- XGBoost price outputs until enough suitable data exists.
- Semantic matching until active catalog data and buyer workflows are in place.
