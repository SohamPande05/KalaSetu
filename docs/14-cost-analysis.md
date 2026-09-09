# KalaSetu — Cost Analysis

## 1. Overview

KalaSetu is designed to be highly cost-efficient by leveraging managed services with generous free tiers, scaling costs predictably only when user volume dictates.

## 2. Expected Infrastructure Costs (Monthly)

### 2.1 MVP / Launch Phase (0 - 1,000 MAUs)

| Service | Purpose | Plan | Est. Cost / Mo |
|---|---|---|---|
| **Supabase** | DB, Auth, Storage, APIs | Free Tier | $0 |
| **Expo EAS** | CI/CD, Builds, Updates | Free Tier (30 builds/mo) | $0 |
| **Vercel/Netlify**| Admin Panel hosting | Free Tier | $0 |
| **Domain Name** | Brand URL | Yearly fee (~$15) | ~$1 |
| **Apple App Store**| iOS Developer Account | $99/year | ~$8 |
| **Google Play** | Android Developer | $25 one-time | $0 |
| **Total (MVP)** | | | **~$9 / month** |

*Note: The MVP is effectively free to run, excluding app store fees.*

### 2.2 Growth Phase (10,000 MAUs)

| Service | Purpose | Plan | Est. Cost / Mo |
|---|---|---|---|
| **Supabase** | DB, Auth, Storage, APIs | Pro Plan | $25 |
| **Supabase Storage**| High image volume | Pro Overage | ~$10 |
| **Expo EAS** | CI/CD, Builds, Updates | Production Plan | $29 |
| **PostHog** | Product Analytics | Free/Starter | $0 |
| **Total (Growth)** | | | **~$64 / month** |

### 2.3 Scale Phase (50,000+ MAUs + AI Features)

| Service | Purpose | Plan | Est. Cost / Mo |
|---|---|---|---|
| **Supabase** | Backend Infrastructure | Pro + Compute Upgrade | ~$60 |
| **Expo EAS** | CI/CD, Builds | Production Plan | $29 |
| **Meilisearch** | Advanced Search | Cloud Standard | ~$30 |
| **Google Vision**| Image tagging | Usage-based | ~$15 |
| **Gemini AI** | Translation | Usage-based | ~$5 |
| **Total (Scale)** | | | **~$139 / month** |

## 3. Cost Optimization Strategies

1.  **Aggressive Image Caching:** By leveraging `expo-image` client-side caching and requesting heavily optimized WebP images, we drastically reduce Supabase Storage egress bandwidth (which is a primary cost driver at scale).
2.  **TanStack Query Caching:** By caching static data (categories, regions) on the client, we minimize unnecessary API calls to the database.
3.  **Local AI Fallbacks:** Before hitting paid cloud APIs (like Speech-to-Text), we rely entirely on the device's native OS capabilities.
4.  **EAS Build Optimization:** We rely on GitHub actions for free linting/testing (Gatekeeper) and only use EAS for actual binary builds, staying within the cheaper/free quotas.
