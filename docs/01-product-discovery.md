# KalaSetu — Product Discovery

## 1. Existing Project Audit

### 1.1 Project Setup
| Aspect | Status | Details |
|---|---|---|
| Framework | ✅ Implemented | React Native 0.86.3 + Expo SDK 57 |
| Language | ✅ Implemented | TypeScript 6.0.3 (strict mode) |
| Routing | ✅ Implemented | Expo Router (file-based, typed routes) |
| Animations | ✅ Implemented | `react-native-reanimated` 4.5.1 + core `Animated` API |
| Gesture handling | ✅ Implemented | `react-native-gesture-handler` 2.32 |
| Icons | ✅ Implemented | `@expo/vector-icons` (MaterialCommunityIcons) |
| Image handling | ✅ Implemented | `expo-image` for optimized images |
| Gradient | ✅ Implemented | `expo-linear-gradient` |
| Deep linking | ✅ Configured | URL scheme `kalasetu://` |
| Web support | ⚠️ Partial | Web output configured but screens are mobile-first |
| React Compiler | ✅ Enabled | `experiments.reactCompiler: true` |

### 1.2 Screens — Status Matrix

| Screen | File | Status | Notes |
|---|---|---|---|
| Landing / Role Selection | `index.tsx` (728 lines) | ✅ Fully built | Language selector (22 Indian languages), role cards (Artisan/Customer), hero card stack, decorative motifs |
| Artisan Login | `artisan-login.tsx` (361 lines) | ✅ Fully built | Google Sign-In button (mock), back navigation, benefits list, language selector |
| Customer Login | `customer-login.tsx` (361 lines) | ✅ Fully built | Nearly identical to artisan login with buyer-specific copy |
| Artisan Registration | `artisan-registration.tsx` (895 lines) | ✅ Fully built | 4-section form (About You, Your Craft, Location, Story), photo upload placeholder, dropdown modals, 11 craft types, 12 states |
| Creating Passport (Loading) | `creating-passport.tsx` (130 lines) | ✅ Fully built | Animated loading screen with rotating sun icon and sequential status text |
| Craft Passport (Profile) | `craft-passport.tsx` (866 lines) | ✅ Fully built | Rich artisan profile card: banner, avatar, voice playback, story, details grid, community impact stats, QR code, share button |
| Artisan Home (Dashboard) | `artisan-home.tsx` (815 lines) | ✅ Fully built | Bento statistics grid, greeting with audio, AI insight card, CTA (add product), recent activity, bottom nav |
| Explore | `explore.tsx` (181 lines) | ⚠️ Template | Expo starter template code, NOT KalaSetu content |

### 1.3 Components

| Component | Status | Notes |
|---|---|---|
| `hero-card-stack.tsx` | ✅ Custom | Swipeable image card stack with PanResponder, dots indicator, gradient overlay |
| `animated-icon.tsx` | ⚠️ Expo template | Expo default splash animation (blue Expo logo). Needs replacement with KalaSetu branding |
| `themed-text.tsx` | ⚠️ Expo template | Generic themed text — not using KalaSetu color palette |
| `themed-view.tsx` | ⚠️ Expo template | Generic themed view |
| `hint-row.tsx` | ⚠️ Expo template | Tutorial helper — can be removed |
| `external-link.tsx` | ⚠️ Expo template | Utility — keep |
| `web-badge.tsx` | ⚠️ Expo template | Web-only badge |
| `app-tabs.tsx` | ⚠️ Expo template | Tab navigator — not used by KalaSetu screens |
| `ui/collapsible.tsx` | ⚠️ Expo template | Used only by explore.tsx |

### 1.4 Design System — Current State

**PARTIALLY IMPLEMENTED**

The visual identity is strong but inconsistently applied:

- **Color palette:** Each screen defines its own `COLORS` object inline (not shared). At least 4 different `COLORS` definitions exist with slight variations.
- **Typography:** Uses system fonts with `Georgia`/`serif` for accent. No centralized type scale.
- **Spacing:** Hardcoded pixel values per screen. The `Spacing` constant in `theme.ts` is from Expo template and not used by KalaSetu screens.
- **Visual motifs:** Background glows, decorative icon motifs, dashed borders — applied per screen. Not in a shared system.
- **Card patterns:** Multiple card patterns (role cards, form cards, bento cards, passport cards). Not extracted into reusable components.

### 1.5 What is Missing

| Category | Details |
|---|---|
| **Backend** | No backend, no database, no API calls. All data is hardcoded |
| **Authentication** | Mock only. Google Sign-In button triggers `setTimeout` → navigate. No actual auth |
| **State management** | No global state. Each screen uses local `useState` |
| **Data models / types** | No shared TypeScript models for artisan, craft, user, etc. |
| **API layer** | No fetch/axios, no API client, no service layer |
| **Form validation** | Registration form has no validation whatsoever |
| **Image upload** | Photo upload is a placeholder (no camera/gallery integration) |
| **Voice/Audio** | Audio buttons exist in UI but no actual audio playback |
| **Search** | No search functionality |
| **Customer flow** | No customer screens beyond login |
| **Notifications** | None |
| **Offline support** | None |
| **Testing** | Zero tests |
| **Error handling** | No error boundaries, no error states |
| **Loading states** | Only the creating-passport animation |
| **Empty states** | None |
| **Deep linking** | Configured in app.json but no actual deep link handling |

### 1.6 Needs Refactoring

1. **COLORS consolidation** — 5+ separate inline COLORS objects must be unified into a single design token system
2. **Splash screen** — Still shows Expo blue branding (`#208AEF`), needs KalaSetu theming
3. **`explore.tsx`** — Expo starter template. Replace or remove
4. **`animated-icon.tsx`** — Uses Expo logo. Replace with KalaSetu logo
5. **Template components** (`hint-row`, `themed-text`, `themed-view`, `app-tabs`, `web-badge`) — Evaluate for removal or refactoring
6. **`process.js`** — One-time code-splitting script. Should be deleted
7. **Navigation architecture** — `_layout.tsx` only registers `index` and `artisan-login` in Stack. Other screens navigate via `router.push()` but aren't declared
8. **Bottom navigation** — Manually coded `<View>` in both `artisan-home` and `craft-passport`. Should use Expo Router tab layout

### 1.7 Potential Technical Risks

| Risk | Severity | Details |
|---|---|---|
| No shared design tokens | Medium | Every new screen will duplicate color/spacing definitions |
| Expo SDK 57 compatibility | Low | Very recent SDK. Some community libraries may lag |
| Large screen files | Medium | `artisan-registration.tsx` (895 lines), `artisan-home.tsx` (815 lines) — hard to maintain |
| Unsplash image dependencies | Medium | Hero cards and profile images load from Unsplash CDN. Will fail offline |
| No TypeScript strict path aliases for screens | Low | Screens import components with relative paths `../components/` |

---

## 2. Product Understanding

### 2.1 Core Problem

> Rural Indian artisans (potters, weavers, bamboo workers, etc.) are **digitally invisible**. They lack the tools, literacy, and connectivity to create a professional online presence, showcase their craft, and reach buyers beyond their local market.

### 2.2 What KalaSetu Solves

KalaSetu ("Bridge of Art") creates a **voice-first, accessible mobile platform** that enables artisans to:
1. Build a **Digital Craft Passport** — a shareable identity card with their story, craft, QR code
2. Create a **product catalog** using voice dictation and camera
3. Receive **buyer inquiries** and manage basic orders
4. Get **AI-powered market insights** (trending crafts, demand signals)

For customers, it enables **direct discovery** of authentic Indian artisans and handmade crafts.

### 2.3 Target Users

| Persona | Description |
|---|---|
| **Rural Artisan (Primary)** | Craftsperson in a village/small town. Limited digital literacy. Speaks regional language (Marathi, Hindi, etc.). Uses low-end Android phone. Has intermittent connectivity |
| **Customer / Buyer** | Urban consumer, NRI, tourist, or institutional buyer (boutiques, hotels, export houses) looking for authentic Indian handmade products |
| **Admin** | Platform operator managing artisan verification, content moderation, and analytics |

### 2.4 Primary User Personas

#### Persona 1: Savitri Tai (Artisan)
- **Age:** 48, Female
- **Location:** Kolhapur, Maharashtra
- **Craft:** Bamboo & Cane Weaving (22 years experience)
- **Device:** Entry-level Android phone (4GB RAM, 2G/3G network)
- **Language:** Marathi (cannot type fluently in English)
- **Digital literacy:** Can use WhatsApp, YouTube. Cannot navigate complex forms
- **Pain points:** Cannot create professional product listings. Middlemen take 40-60% margin. No visibility beyond local weekly market
- **Job to be done:** "I want buyers to find me and order directly, without needing a middleman"

#### Persona 2: Priya (Customer)
- **Age:** 29, Female
- **Location:** Mumbai / Bangalore
- **Device:** Mid-range to flagship phone, 4G/5G
- **Language:** English, Hindi
- **Behavior:** Shops online (Amazon, Instagram). Values authenticity and sustainability
- **Pain points:** Can't distinguish authentic handmade from mass-produced. No way to verify artisan claims. Wants to "support real artisans" but doesn't know how
- **Job to be done:** "I want to discover authentic Indian crafts and buy directly from the artisan who made them"

### 2.5 Core Value Proposition

> KalaSetu is the only platform where a rural artisan can create a verified digital identity, catalog, and storefront using just their voice and camera — and where a buyer can discover, verify, and directly support that artisan.

### 2.6 Key Use Cases

1. Artisan creates a Digital Craft Passport (profile) with voice assistance
2. Artisan adds products by photographing them and describing via voice
3. Customer discovers crafts by region, craft type, or artisan story
4. Customer contacts artisan directly for inquiry/order
5. Artisan receives and manages inquiries
6. Artisan shares their Craft Passport via WhatsApp/QR code
7. Admin verifies artisan profiles and moderates content

### 2.7 Business / Product Goals

| Goal | Type |
|---|---|
| Onboard 1,000 verified artisans in Year 1 | Growth |
| Enable artisans to receive direct buyer inquiries | Core product |
| Reduce artisan dependency on middlemen | Social impact |
| Preserve and document traditional craft knowledge | Cultural |
| Build a searchable catalog of Indian crafts by region and technique | Platform |
| Achieve GI Tag authentication for listed crafts | Trust & differentiation |

### 2.8 MVP Scope (ASSUMPTION)

Based on the existing code and README, the MVP should include:

**Artisan side:**
- Registration (voice-assisted)
- Digital Craft Passport (profile)
- Product catalog (basic: photo + description)
- Dashboard (orders, inquiries, earnings overview)
- WhatsApp/QR sharing

**Customer side:**
- Browse/search crafts and artisans
- View artisan profiles and products
- Send inquiry to artisan
- Save favorites

**Platform:**
- Authentication (Google + phone OTP)
- Basic admin panel (artisan verification)
- Multilingual UI (English, Hindi, Marathi)

### 2.9 Future Scope (NOT MVP)

- In-app payments / marketplace transactions
- AI craft classification from photos
- Semantic search / recommendations
- Voice-based product listing
- Audio stories on artisan profiles
- Video content
- Tourism partnerships
- B2B wholesale features
- Advanced analytics dashboard
- Artisan training / educational content

---

## 3. User Flows

### 3.1 Artisan Flow

```
[Landing] → Select "I'm an Artisan" → [Artisan Login]
    ↓ (first time)              ↓ (returning)
[Registration Form]        [Google Sign-In]
    ↓                           ↓
[Creating Passport ...]    [Artisan Home Dashboard]
    ↓
[Craft Passport Preview]
    ↓
[Artisan Home Dashboard]
    ↓
  ├── [Add Product] → Photo → Voice Description → Publish
  ├── [View Products] → Edit / Delete
  ├── [View Inquiries] → Reply (voice/text)
  ├── [View Orders] → Status updates
  ├── [My Profile / Craft Passport] → Edit → Share (WhatsApp/QR)
  └── [Messages] → Chat with buyers
```

### 3.2 Customer Flow

```
[Landing] → Select "I'm a Customer" → [Customer Login]
    ↓ (first time)              ↓ (returning)
[Google Sign-In]           [Google Sign-In]
    ↓                           ↓
[Customer Home / Explore]
    ↓
  ├── [Browse by Category] → [Craft List] → [Craft Detail] → [Artisan Profile]
  ├── [Browse by Region] → [Artisan List] → [Artisan Profile] → [Products]
  ├── [Search] → Results → [Craft Detail] / [Artisan Profile]
  ├── [Favorites] → Saved artisans / products
  └── [Send Inquiry] → Form → Confirmation
```

### 3.3 Admin Flow (ASSUMPTION)

```
[Admin Web Login]
    ↓
[Dashboard] → Overview metrics
    ↓
  ├── [Artisan Management] → Verify / Reject / Suspend
  ├── [Craft Management] → Categories / Regions / Tags
  ├── [Content Moderation] → Flagged content / Reports
  ├── [Featured Content] → Curate homepage / highlights
  └── [Analytics] → Users, searches, popular crafts
```
