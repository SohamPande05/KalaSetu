# KalaSetu — Technical Requirements Document (TRD)

## 1. Technology Stack — Recommended

### 1.1 Frontend

| Layer | Technology | Version | Rationale |
|---|---|---|---|
| **Framework** | React Native | 0.86.x | Already in use. Industry standard for cross-platform mobile |
| **Toolchain** | Expo SDK | 57 | Already in use. Managed workflow reduces native complexity |
| **Router** | Expo Router | 57.x | Already in use. File-based routing with typed routes |
| **Language** | TypeScript | 6.x (strict) | Already in use. Essential for type safety at scale |
| **Client State** | Zustand | 5.x | Lightweight, minimal boilerplate, perfect for small-to-mid apps. Better DX than Redux for this project size |
| **Server State** | TanStack Query | 5.x | Industry standard for API data caching, background refetch, optimistic updates |
| **Forms** | React Hook Form + Zod | Latest | RHF: performant, minimal re-renders. Zod: type-safe validation with TS inference |
| **Animations** | react-native-reanimated | 4.x | Already in use. 60fps worklet-based animations |
| **Gestures** | react-native-gesture-handler | 2.x | Already in use |
| **Images** | expo-image | 57.x | Already in use. Built-in caching, blurhash, progressive loading |
| **Icons** | @expo/vector-icons | 15.x | Already in use. MaterialCommunityIcons |
| **Styling** | StyleSheet (unified tokens) | Native | Keep existing approach but centralize into a design token system. No NativeWind — adds build complexity for marginal benefit |

### 1.2 Backend (Pure FastAPI)

| Layer | Technology | Rationale |
|---|---|---|
| **Framework** | Pure FastAPI (Python 3.11+) | High asynchronous throughput, native OpenAPI/Swagger docs, strict Pydantic v2 validation, zero vendor lock-in |
| **Server** | Uvicorn (ASGI) | Production-ready asynchronous request handling with worker process pooling |
| **Database** | PostgreSQL 16 (asyncpg) | Deeply relational craft data, ACID guarantees for escrow payments, native pgvector support |
| **ORM & Migrations** | SQLAlchemy 2.0 Async + Alembic | Type-safe, non-blocking asynchronous database operations and version-controlled schema migrations |
| **Realtime / Chat** | FastAPI WebSockets | Persistent bidirectional duplex communication for real-time in-app buyer–artisan chat and negotiations |
| **Auth** | OAuth2 + JWT (python-jose, passlib) | Stateless, role-based access control (Artisan, Customer, Admin) with bcrypt password hashing |
| **Storage** | AWS S3 / Cloudinary | CDN-backed image compression, secure audio URL signing, and digital provenance certificates |
| **Cache & Task Queue** | Redis 7 | In-memory query caching and background task broker for audio transcription and image resizing |

### 1.3 AI / ML Stack (Sahayak AI)

| Use Case | Service / Model | Rationale |
|---|---|---|
| **Vernacular Speech-to-Text** | Sarvam AI (Saaras ASR) | State-of-the-art accuracy for regional Indian languages (Marathi, Hindi) with rural workshop noise tolerance |
| **Multilingual Translation** | Sarvam AI (Mayura Translation) | Context-aware translation of craft terminologies and synchronized English subtitles for buyer playback |
| **Multimodal Vision & Listing** | Google Gemini 2.5 Flash | High-speed, cost-effective vision + text reasoning for synthesizing complete craft listings from photos and audio |
| **Fair Price Prediction** | XGBoost Regression Model | Interpretable tabular regression predicting fair market clearing prices using historical data, materials, and fair wages |
| **Semantic Craft Search** | PostgreSQL pgvector | Vector cosine similarity queries inside PostgreSQL for natural language craft discovery without external vector DB costs |

### 1.4 Infrastructure

| Service | Technology | Rationale |
|---|---|---|
| **Builds** | Expo EAS Build | Managed build service. No local Xcode/Android Studio needed |
| **OTA Updates** | Expo EAS Update | Push JS bundle updates without app store review |
| **CI/CD** | GitHub Actions + EAS Workflows | GH Actions for lint/test, EAS for builds |
| **Crash Reporting** | Sentry (expo-sentry) | Industry standard. Free tier sufficient for MVP |
| **Analytics** | PostHog (self-hosted on Supabase) or Mixpanel (free tier) | Privacy-respecting. Event-based analytics |
| **Push Notifications** | Expo Notifications + Supabase Edge Functions | Expo handles token management. Edge Functions trigger sends |

---

## 2. Why Supabase Over Firebase

| Criterion | Supabase | Firebase | Decision |
|---|---|---|---|
| **Data model** | PostgreSQL (relational) | Firestore (NoSQL, document) | KalaSetu has deeply relational data (artisans → crafts → categories → regions → products). SQL joins are essential. **Supabase wins** |
| **Pricing predictability** | Flat tiers ($0 → $25/mo) | Pay-per-operation (can spike) | A "chatty" mobile app with many reads can generate unpredictable Firebase bills. **Supabase wins** |
| **Vendor lock-in** | Open source PostgreSQL. Self-hostable | Proprietary. Google Cloud only | Critical for a social-impact project that may need to migrate. **Supabase wins** |
| **Offline support** | Basic (via client cache) | Gold standard (Firestore offline) | Firebase is stronger here. But KalaSetu's MVP can use TanStack Query caching + expo-image cache as sufficient offline support |
| **Search** | PostgreSQL FTS + pgvector | Requires Algolia or custom | Supabase's built-in search is sufficient for MVP. **Supabase wins** |
| **Row-Level Security** | Native PostgreSQL RLS policies | Firestore security rules | Both are good. RLS is more powerful for complex rules. **Tie** |
| **Image transformations** | Built-in (Supabase Storage) | Requires Firebase Extensions or Cloud Functions | **Supabase wins** for simplicity |
| **Push notifications** | Requires Expo Notifications | Firebase Cloud Messaging (FCM) built-in | Firebase is stronger. But Expo Notifications works with both. **Firebase slight edge** |

**Verdict:** Supabase is the better fit for KalaSetu's relational data model, budget constraints, and long-term portability needs. Firebase's superior offline support is mitigated by TanStack Query's caching.

---

## 3. Why Zustand Over Redux Toolkit

| Criterion | Zustand | Redux Toolkit |
|---|---|---|
| Bundle size | ~1KB | ~11KB |
| Boilerplate | Minimal (single function) | Moderate (slices, store config) |
| Learning curve | Very low | Moderate |
| DevTools | Zustand DevTools middleware | Redux DevTools (more mature) |
| Team size fit | Solo to small team | Large teams with strict conventions |
| Performance | Excellent (selective re-renders) | Excellent (with `createSelector`) |

**Verdict:** KalaSetu is a small team project. Zustand's simplicity means faster development with the same performance. Switch to Redux Toolkit only if the team grows to 5+ developers.

---

## 4. Frontend Architecture

### 4.1 Recommended Folder Structure

```
src/
├── app/                          # Expo Router screens (file-based routing)
│   ├── (auth)/                   # Auth group (login, register)
│   │   ├── _layout.tsx
│   │   ├── artisan-login.tsx
│   │   ├── customer-login.tsx
│   │   └── artisan-registration.tsx
│   ├── (artisan)/                # Artisan tab group (protected)
│   │   ├── _layout.tsx           # Tab navigator for artisan
│   │   ├── home.tsx
│   │   ├── products/
│   │   │   ├── index.tsx         # Product list
│   │   │   ├── [id].tsx          # Product detail
│   │   │   └── add.tsx           # Add product
│   │   ├── orders.tsx
│   │   ├── messages.tsx
│   │   └── profile.tsx           # Craft Passport
│   ├── (customer)/               # Customer tab group (protected)
│   │   ├── _layout.tsx
│   │   ├── home.tsx              # Discovery feed
│   │   ├── search.tsx
│   │   ├── favorites.tsx
│   │   └── profile.tsx
│   ├── artisan/[id].tsx          # Public artisan profile (deep link)
│   ├── craft/[id].tsx            # Public craft detail (deep link)
│   ├── _layout.tsx               # Root layout
│   ├── index.tsx                 # Landing / role selection
│   └── creating-passport.tsx
├── components/
│   ├── ui/                       # Generic UI primitives
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   ├── DropdownSelect.tsx
│   │   ├── Avatar.tsx
│   │   ├── Skeleton.tsx
│   │   └── EmptyState.tsx
│   ├── craft/                    # Craft-specific components
│   │   ├── CraftCard.tsx
│   │   ├── CraftPassport.tsx
│   │   └── CategoryPill.tsx
│   ├── artisan/                  # Artisan-specific components
│   │   ├── ArtisanCard.tsx
│   │   ├── BentoStats.tsx
│   │   └── InquiryCard.tsx
│   ├── layout/                   # Layout components
│   │   ├── ScreenWrapper.tsx
│   │   ├── Header.tsx
│   │   └── BottomNav.tsx
│   └── hero-card-stack.tsx       # Keep existing
├── hooks/
│   ├── useAuth.ts
│   ├── useArtisan.ts
│   ├── useCrafts.ts
│   ├── useInquiries.ts
│   ├── useFavorites.ts
│   └── useLanguage.ts
├── services/
│   ├── supabase.ts               # Supabase client init
│   ├── auth.ts                   # Auth service
│   ├── artisans.ts               # Artisan API calls
│   ├── products.ts               # Product API calls
│   ├── inquiries.ts              # Inquiry API calls
│   ├── storage.ts                # Image upload service
│   └── notifications.ts          # Push notification service
├── store/
│   ├── authStore.ts              # Zustand: auth state
│   ├── languageStore.ts          # Zustand: selected language
│   └── uiStore.ts                # Zustand: UI state (modals, toasts)
├── types/
│   ├── artisan.ts
│   ├── product.ts
│   ├── craft.ts
│   ├── inquiry.ts
│   ├── user.ts
│   └── database.ts               # Supabase generated types
├── constants/
│   ├── colors.ts                 # Unified color tokens
│   ├── typography.ts             # Font sizes, weights, line heights
│   ├── spacing.ts                # Spacing scale
│   ├── categories.ts             # Craft categories
│   ├── regions.ts                # Indian states/districts
│   └── languages.ts              # Supported languages
├── utils/
│   ├── formatters.ts             # Date, currency, number formatting
│   ├── validators.ts             # Validation helpers
│   └── storage.ts                # AsyncStorage helpers
├── i18n/
│   ├── en.json
│   ├── hi.json
│   ├── mr.json
│   └── index.ts                  # i18n setup
└── global.css
```

### 4.2 Data Flow Architecture

```
[Screen] → useQuery (TanStack) → [Service] → [Supabase Client] → [PostgreSQL]
                ↕
         [Zustand Store] ← (auth state, UI state, language)
                ↕
         [Components] ← (props from screen, store selectors)
```

### 4.3 Error Handling Strategy

| Layer | Approach |
|---|---|
| API errors | TanStack Query `onError` callbacks + global error boundary |
| Form validation | Zod schemas with React Hook Form `resolver` |
| Network failures | TanStack Query retry (3x with exponential backoff) |
| Auth errors | Redirect to login with toast notification |
| Unexpected errors | React Error Boundary component wrapping each screen group |
| Image load failures | expo-image fallback placeholder |

### 4.4 Offline Strategy (MVP)

| Data | Approach |
|---|---|
| Artisan's own profile | TanStack Query cache (staleTime: 5min) |
| Product catalog | TanStack Query cache |
| Browse/search results | TanStack Query cache (staleTime: 1min) |
| Images | expo-image built-in disk cache |
| Form submissions | Queue failed submissions, retry on reconnect (post-MVP) |

---

## 5. Localization Architecture

### MVP Approach: Static UI Translation

- Use `react-i18next` with JSON translation files
- Supported languages: English (default), Hindi, Marathi
- Language selection stored in Zustand + AsyncStorage
- All UI strings come from translation files
- Dynamic content (artisan stories, product descriptions) stays in original language

### Post-MVP: Dynamic Content Translation

- Use Gemini Flash API for on-demand translation of artisan-generated content
- Cache translations in database
- Show original language + translated version

### Font Considerations

- Devanagari script (Hindi, Marathi) is well-supported by system fonts on Android and iOS
- No custom font packages needed for Indian languages — system fonts handle Unicode correctly
- Test: Assamese (অসমীয়া), Tamil (தமிழ்), Telugu (తెలుగు) — all use system Unicode fonts

---

## 6. Image / Media Architecture

### 6.1 Upload Flow

```
[Camera/Gallery] → [Client-side resize to max 1200px] → [Upload to Supabase Storage]
                                                              ↓
                                                    [Storage trigger → Edge Function]
                                                              ↓
                                                    [Generate thumbnails: 200px, 400px, 800px]
                                                              ↓
                                                    [Store URLs in products/artisans table]
```

### 6.2 Specifications

| Parameter | Value |
|---|---|
| Max upload size | 5MB per image |
| Accepted formats | JPEG, PNG, WebP |
| Client resize | Max 1200px longest edge before upload |
| Thumbnail sizes | 200px (list), 400px (card), 800px (detail) |
| Storage | Supabase Storage (S3-compatible) |
| CDN | Supabase Storage CDN (built-in) |
| Caching | expo-image disk cache (automatic) |
| Moderation | Manual admin review (MVP). AI moderation post-MVP |

### 6.3 Cost Estimate

- Supabase Free Tier: 1GB storage, 2GB bandwidth
- Supabase Pro: 100GB storage, 250GB bandwidth ($25/mo base)
- At ~500KB/image average: Free tier supports ~2,000 images
- Pro tier: ~200,000 images
