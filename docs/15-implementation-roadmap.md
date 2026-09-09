# KalaSetu — Implementation Roadmap

## Overview

This roadmap defines the dependency-aware sequence for building KalaSetu. It prioritizes foundational architecture first, followed by the core artisan value proposition, and finally customer discovery.

---

## Phase 0: Project Cleanup & Foundation (Current Phase)
*Goal: Solidify the existing codebase for scalable development.*

- [x] Document architecture and strategy (PRD, TRD, etc.)
- [ ] Implement central Design System tokens (`constants/colors.ts`, typography, spacing)
- [ ] Refactor existing screens (`index.tsx`, `artisan-registration.tsx`) to use central tokens
- [ ] Remove Expo template cruft (`explore.tsx`, unused components)
- [ ] Implement new folder structure (`app/(auth)`, `app/(artisan)`, etc.)
- [ ] Set up Supabase client in codebase (environment variables)

---

## Phase 1: Data Layer & Authentication
*Goal: Establish backend connection and user identity.*

- [ ] Set up Supabase project (Database schemas, RLS policies)
- [ ] Create `Zustand` auth store
- [ ] Implement Google OAuth sign-in flow
- [ ] Implement Phone/OTP auth flow (Artisan primary)
- [ ] Build profile creation logic mapping `auth.users` to `public.profiles`

---

## Phase 2: Core Artisan Features (The Craft Passport)
*Goal: Allow an artisan to create their identity and catalog.*

- [ ] Build Supabase Storage integration for image uploads
- [ ] Refactor `artisan-registration.tsx` to save data to database (React Hook Form + Zod)
- [ ] Refactor `craft-passport.tsx` to read live data
- [ ] Build Artisan Dashboard (`artisan-home.tsx`) linking to real data
- [ ] Build "Add Product" screen (Photo upload + details)
- [ ] Build "My Products" list view (CRUD operations)

---

## Phase 3: Core Customer Features (Discovery)
*Goal: Allow customers to browse and find artisans/products.*

- [ ] Build Customer Home feed (Fetching active products)
- [ ] Implement `FlashList` for performant scrolling
- [ ] Build Category & Region filter logic
- [ ] Implement basic PostgreSQL Full-Text Search
- [ ] Build public Product Detail screen
- [ ] Build Favorites functionality (Save to database)

---

## Phase 4: Interaction (Inquiries)
*Goal: Connect buyers and sellers.*

- [ ] Build Inquiry Modal (Customer sends message)
- [ ] Build Artisan Inquiry Inbox (View messages)
- [ ] Implement Inquiry status updates (New → Read → Replied)
- [ ] Setup Expo Push Notifications for new inquiries

---

## Phase 5: Polish & Deployment
*Goal: Make it production-ready.*

- [ ] Implement Localization framework (i18n, Hindi/Marathi translation files)
- [ ] Verify accessibility (VoiceOver/TalkBack testing)
- [ ] Add empty states, error boundaries, and loading skeletons
- [ ] Setup GitHub Actions CI pipeline
- [ ] Configure EAS Build profiles (Staging vs Prod)
- [ ] Final manual device testing
- [ ] Submit to App Store / Google Play

---

## Phase 6: Post-MVP (Future)

- [ ] Implement Meilisearch for advanced typo-tolerant search
- [ ] Build Admin web dashboard
- [ ] Integrate Google Cloud Vision for automated product tagging
- [ ] Integrate Gemini for automatic translation of artisan stories

---

## Risk Register

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Artisans struggle with form inputs | High | High | Emphasize OS native voice-to-text. Simplify forms. |
| Unpredictable Supabase usage | Low | Medium | Strict TanStack Query caching. Avoid infinite fetching loops. |
| Large bundle size / slow startup | Medium | Medium | Use Hermes. Avoid heavy libraries. Optimize images. |
| Apple App Store rejection (business model) | Medium | High | Clarify in review notes that inquiries do not equal digital purchases (no Apple Tax). |
