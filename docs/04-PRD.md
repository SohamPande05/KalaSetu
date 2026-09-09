# KalaSetu — Product Requirements Document (PRD)

## 1. Executive Summary

KalaSetu is a mobile-first platform that bridges the digital divide for rural Indian artisans by providing a voice-first, accessible interface for creating a digital identity ("Craft Passport"), managing a product catalog, and connecting directly with buyers. It simultaneously serves as a discovery platform for customers seeking authentic, handmade Indian crafts with verified provenance.

## 2. Product Vision

> To be the definitive digital bridge between India's artisan heritage and the modern world — empowering every craftsperson with a digital identity and direct market access, while preserving and celebrating India's craft traditions.

## 3. Problem Statement

- **For artisans:** Rural craftspeople lack digital tools accessible to them. Existing platforms require typing fluency, English proficiency, and smartphone expertise. Middlemen capture 40-60% of value. Traditional crafts are dying because artisans can't sustain economically.
- **For buyers:** No reliable way to discover authentic Indian artisans, verify craft authenticity, or purchase directly from makers. Existing platforms either lack cultural depth or bury artisans in generic product listings.

## 4. Goals

| # | Goal | Metric |
|---|---|---|
| G1 | Enable artisans to create a professional digital presence in <10 minutes | Time-to-first-passport |
| G2 | Facilitate direct artisan-buyer connections | Inquiries per artisan per month |
| G3 | Build a searchable catalog of verified Indian crafts | Total crafts + verified artisan ratio |
| G4 | Support 22+ Indian languages | Language coverage |
| G5 | Work on low-end devices and poor connectivity | Performance on 2GB RAM / 3G |

## 5. Non-Goals (MVP)

- In-app payments / checkout
- Shipping / logistics management
- Video content creation
- AI-generated product descriptions
- Artisan training / educational content
- B2B wholesale features
- Web application for artisans
- Social features (following, feeds, comments)
- In-app chat (use WhatsApp redirect initially)

## 6. Target Users

See [01-product-discovery.md](./01-product-discovery.md) Section 2.3 for detailed personas.

## 7. User Stories

### Artisan Stories

| ID | Story | Priority |
|---|---|---|
| AS-1 | As an artisan, I want to register using my phone number and voice so I don't need to type | Must Have |
| AS-2 | As an artisan, I want to create my Craft Passport with my photo, story, craft type, and location | Must Have |
| AS-3 | As an artisan, I want to add products by taking a photo and speaking a description | Must Have |
| AS-4 | As an artisan, I want to share my Craft Passport via WhatsApp and QR code | Must Have |
| AS-5 | As an artisan, I want to see my dashboard with products, inquiries, and orders summary | Must Have |
| AS-6 | As an artisan, I want to receive notifications when a buyer sends an inquiry | Should Have |
| AS-7 | As an artisan, I want to edit my profile and products | Must Have |
| AS-8 | As an artisan, I want to hear AI insights about trending crafts in my language | Could Have |
| AS-9 | As an artisan, I want my profile to show my GI Tag certification if applicable | Should Have |
| AS-10 | As an artisan, I want to see the app in my regional language | Must Have |

### Customer Stories

| ID | Story | Priority |
|---|---|---|
| CS-1 | As a customer, I want to browse crafts by category (pottery, weaving, etc.) | Must Have |
| CS-2 | As a customer, I want to browse artisans by region/state | Must Have |
| CS-3 | As a customer, I want to search for specific crafts or artisans | Must Have |
| CS-4 | As a customer, I want to view an artisan's Craft Passport with their story and products | Must Have |
| CS-5 | As a customer, I want to save/favorite artisans and products | Should Have |
| CS-6 | As a customer, I want to send an inquiry to an artisan about a product | Must Have |
| CS-7 | As a customer, I want to see verified/authentic artisan badges | Should Have |
| CS-8 | As a customer, I want to filter crafts by price range, craft type, region | Should Have |

### Admin Stories

| ID | Story | Priority |
|---|---|---|
| AD-1 | As an admin, I want to review and verify new artisan registrations | Must Have |
| AD-2 | As an admin, I want to manage craft categories, regions, and art forms | Must Have |
| AD-3 | As an admin, I want to moderate reported content | Should Have |
| AD-4 | As an admin, I want to view platform analytics | Should Have |
| AD-5 | As an admin, I want to feature specific artisans or crafts on the home page | Could Have |

## 8. Functional Requirements

### 8.1 Authentication
- Google Sign-In (artisan + customer)
- Phone number + OTP (primary for artisans)
- Role-based access: artisan, customer, admin
- Session persistence
- Secure token storage

### 8.2 Artisan Profile (Craft Passport)
- Photo upload (camera + gallery)
- Full name, mobile number, craft type, experience, state, district
- Craft story (text + voice input)
- Technique, materials, tradition details
- Community impact data
- GI Tag status
- QR code generation
- Share via WhatsApp, copy link
- Verification status badge

### 8.3 Product Catalog
- Product photo (multiple images)
- Product name, description (text + voice)
- Category, price range, dimensions
- Materials used
- Available quantity
- Product status (active, sold out, draft)

### 8.4 Customer Discovery
- Home feed with featured artisans and crafts
- Category browsing (pottery, weaving, painting, etc.)
- Region browsing (state → district)
- Search with typo tolerance and multilingual support
- Filters: category, region, price range, verified status
- Artisan profile view
- Product detail view

### 8.5 Inquiry System
- Customer sends inquiry on a product or artisan
- Artisan receives push notification
- Inquiry includes: product reference, customer message, contact info
- Inquiry status: new, read, replied, closed
- WhatsApp redirect for continued conversation

### 8.6 Favorites
- Save/unsave artisans
- Save/unsave products
- Favorites list view

### 8.7 Notifications
- Push notifications for new inquiries
- Profile verification status updates
- System announcements

### 8.8 Localization
- UI in English, Hindi, Marathi (MVP)
- Language selector on all key screens
- Content remains in original language (translation is post-MVP)

## 9. Non-Functional Requirements

| Requirement | Target |
|---|---|
| App startup time | <3 seconds on mid-range device |
| Screen render time | <1 second |
| Image upload | <5 seconds on 3G |
| Search latency | <500ms |
| Offline support | Cached artisan profiles viewable offline |
| Minimum device | Android 8+, 2GB RAM |
| Accessibility | WCAG 2.1 AA (color contrast, touch targets, screen reader) |
| Security | OWASP Mobile Top 10 compliance |
| Availability | 99.5% uptime |

## 10. MVP Feature Matrix

| Feature | User Value | Business Value | Complexity | Priority |
|---|---|---|---|---|
| Phone/Google auth | High | High | Medium | **Must Have** |
| Artisan registration form | High | High | Low | **Must Have** |
| Craft Passport (profile) | High | High | Medium | **Must Have** |
| Product catalog (CRUD) | High | High | Medium | **Must Have** |
| Artisan dashboard | High | Medium | Medium | **Must Have** |
| Customer browse/search | High | High | Medium | **Must Have** |
| Inquiry system | High | High | Medium | **Must Have** |
| QR / WhatsApp sharing | High | High | Low | **Must Have** |
| Favorites | Medium | Medium | Low | **Should Have** |
| Push notifications | Medium | Medium | Medium | **Should Have** |
| Admin panel (basic) | Low (user) | High (ops) | Medium | **Should Have** |
| Multilingual UI | High | Medium | Medium | **Should Have** |
| AI craft insights | Medium | Medium | High | **Could Have** |
| Voice input for forms | High | Medium | High | **Could Have** |
| Semantic search | Medium | Medium | High | **Won't Have Yet** |
| In-app payments | High | High | High | **Won't Have Yet** |
| Video content | Medium | Low | High | **Won't Have Yet** |
| Recommendation engine | Medium | Medium | High | **Won't Have Yet** |

## 11. Success Metrics / KPIs

| Metric | Target (6 months) |
|---|---|
| Registered artisans | 500 |
| Verified artisans | 300 |
| Products listed | 2,000 |
| Monthly active users (total) | 5,000 |
| Inquiries sent | 500/month |
| Craft Passport shares | 1,000/month |
| App store rating | 4.0+ |
| Artisan retention (30-day) | 40% |
| Customer return rate (30-day) | 25% |

## 12. Risks

See [15-implementation-roadmap.md](./15-implementation-roadmap.md) for risk register.

## 13. Assumptions

1. **ASSUMPTION:** Artisans have access to a smartphone with camera and internet (at least intermittent 3G)
2. **ASSUMPTION:** Google Sign-In is accessible to most Indian users (high Android penetration)
3. **ASSUMPTION:** WhatsApp sharing is the primary organic growth channel
4. **ASSUMPTION:** Initial artisan onboarding will be assisted (field team or NGO partners)
5. **ASSUMPTION:** Buyers will prefer inquiry-based flow over immediate checkout for handmade items
6. **ASSUMPTION:** GI Tag verification can be done manually by admin initially

## 14. Dependencies

- Supabase (backend infrastructure)
- Google OAuth (authentication)
- Expo EAS (builds and deployment)
- Push notification service
- Image storage and CDN
- AI APIs (post-MVP: Google Cloud Vision, Gemini)
