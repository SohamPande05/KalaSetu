# KalaSetu — System Architecture

## 1. High-Level Architecture Overview

KalaSetu follows a modern, decoupled architecture centered around a React Native application (Expo SDK 57) and a high-performance **Pure FastAPI** backend running on Python 3.11+.

```mermaid
graph TD
    Client[Mobile & Web Client<br>React Native + Expo SDK 57]
    
    subgraph FastAPI Application Layer
        Uvicorn[Uvicorn ASGI Server]
        FastAPI[FastAPI Application]
        AuthService[Auth Service<br>JWT + OAuth2]
        WS[FastAPI WebSockets<br>Real-Time In-App Chat]
        APIRouters[Domain Routers<br>Artisans, Products, Buyer Feed, Orders, Quotes]
        AIService[AI Orchestrator<br>Sarvam AI + Gemini 2.5 + XGBoost]
    end
    
    subgraph Persistence & Intelligence Layer
        DB[(PostgreSQL 16 DB<br>+ pgvector)]
        RedisCache[(Redis 7 Cache<br>& Task Queue)]
    end
    
    subgraph External Cloud Services
        MediaStorage[Supabase Storage<br>Private Product Media Buckets]
        PaymentGW[Razorpay Route<br>UPI & Escrow Payouts]
        Logistics[Shiprocket API<br>Pickup & Tracking]
        Sarvam[Sarvam AI<br>Saaras ASR & Mayura Translation]
        Gemini[Google Gemini 2.5 Flash<br>Multimodal Vision & Listing]
        Push[Expo Push Notifications]
    end

    Client -->|HTTPS REST API + JWT| FastAPI
    Client -->|Persistent WSS Connection| WS
    Client -->|Uploads/Fetches Media| MediaStorage
    
    FastAPI --> AuthService
    FastAPI --> APIRouters
    FastAPI --> WS
    FastAPI --> AIService
    
    AuthService --> DB
    APIRouters --> DB
    APIRouters --> RedisCache
    WS --> DB
    
    AIService --> Sarvam
    AIService --> Gemini
    AIService --> RedisCache
    
    APIRouters --> PaymentGW
    APIRouters --> Logistics
    APIRouters --> Push
```

---

## 2. Frontend Architecture (React Native & Expo)

The frontend is built with React Native and Expo SDK 57, utilizing Expo Router for file-based navigation across two primary marketplace personas:

### 2.1 Component & Route Hierarchy

```mermaid
graph TD
    App[Root Layout] --> Providers[App Providers<br>Auth, Theme, QueryClient]
    Providers --> Nav[Expo Router Navigation]
    
    Nav --> AuthStack[Auth Stack `(auth)`]
    Nav --> ArtisanTabs[Artisan Portal `(artisan)`]
    Nav --> CustomerTabs[Buyer Storefront `(customer)`]
    
    AuthStack --> ALogin[Artisan Login]
    AuthStack --> CLogin[Customer Login]
    AuthStack --> AReg[Artisan Registration]
    
    ArtisanTabs --> AHome[Artisan Home Dashboard]
    ArtisanTabs --> AProducts[Product Management & 5-Step AI Voice Flow]
    ArtisanTabs --> AOrders[Order Lifecycle: Prepare, Shipped, Completed]
    ArtisanTabs --> AMessages[Inquiries & Quotes]
    ArtisanTabs --> AProfile[Craft Passport]
    
    CustomerTabs --> CHome[Discovery Feed & Story Hub]
    CustomerTabs --> CMap[Interactive Regional Craft Map]
    CustomerTabs --> CProduct[Storytelling Product & Maker Audio]
    CustomerTabs --> CQuotes[Quote Review & Razorpay Checkout]
    CustomerTabs --> CFavorites[Saved Heirlooms]
```

### 2.2 State Management Architecture
1. **Server State (TanStack Query):** Manages asynchronous data fetching, caching, deduplication, and optimistic background updates from the FastAPI backend.
2. **Shared Client State (Zustand):** Manages global synchronous state such as user authentication tokens, active role (artisan vs. buyer), and selected language.
3. **Local UI State (React `useState`):** Manages component-specific state such as capture permissions, selected media, recording, and review controls.

### 2.3 Form & Input Architecture
- **Voice-First Input:** `expo-audio` records a product voice story with playback and retake. Product audio is private and retained with the product after save; raw recordings are not uploaded by the current Expo flow.
- **Image Capture & Caching:** `expo-image-picker` captures/selects product photos; `expo-image` previews them. The current flow holds media locally and has not connected Storage uploads.

---

## 3. Backend Architecture (Pure FastAPI)

KalaSetu utilizes a custom asynchronous Python backend built with **FastAPI** to maximize execution speed, maintain strict type safety via Pydantic v2, and eliminate third-party vendor lock-in.

### 3.1 Data Flow
1. **Client Request:** The mobile/web client makes HTTPS requests to the FastAPI backend attaching a standard `Authorization: Bearer <JWT>` header.
2. **FastAPI Dependencies:** Injectable dependencies validate JWT signatures, extract user roles, and provide asynchronous database sessions (`get_db`).
3. **Domain Services:** Encapsulate business logic (e.g. order escrow lifecycle, quote expiration, pricing calculations).
4. **SQLAlchemy 2.0 (Async):** Non-blocking ORM queries via `asyncpg` ensure high concurrency without thread starvation.

### 3.2 Real-Time In-App Messaging Architecture (WebSockets)
- **FastAPI WebSockets (`/ws/chat/{inquiry_id}`):** Provides full-duplex, persistent socket communication between buyers and artisans.
- **Connection Manager:** Tracks active connections by user and inquiry room.
- **Message Persistence:** Every text and audio message is persisted in PostgreSQL so chat history is synchronized across devices.
- **Push Notification Fallback:** If the recipient is offline when a WebSocket message is sent, an Expo Push Notification is dispatched immediately.

---

## 4. Search & AI Intelligence Architecture ("Sahayak AI")

### 4.1 Speech-to-Text & Regional Language (Sarvam AI)
- **Saaras ASR:** Converts regional artisan voice notes (Marathi, Hindi, Gujarati, Bengali, etc.) into accurate text, trained specifically on rural Indian accents.
- **Mayura Translation:** Asynchronously translates artisan stories and audio captions into English for urban and global buyers.

### 4.2 Multimodal Vision & Listing Generation (Google Gemini 2.5 Flash)
- Analyzes uploaded craft photos combined with the transcribed artisan voice prompt.
- Extracts structured attributes: category, raw materials, traditional weaving/pottery technique, dimensions, and craft story.

### 4.3 AI Guiding Shield & Price Prediction (XGBoost)
- Predicts fair market price ranges based on:
  $$\text{Price} = \text{Raw Materials} + (\text{Labor Hours} \times \text{Fair Wage Index}) + \text{Packaging/Logistics} + \text{Artisan Margin}$$
- **XGBoost Regression Model:** Evaluates historical marketplace transactions, seasonal festival demand (e.g. Diwali clayware), and regional material cost fluctuations.

### 4.4 Semantic Natural Language Search (PostgreSQL pgvector)
- Craft titles, descriptions, and story transcripts are embedded using multilingual vector models.
- Stored directly in PostgreSQL using the `pgvector` extension.
- Buyers can query using natural language (e.g. *"traditional clay water cooler"*) which semantically matches vernacular titles (e.g. *"Mitti ka Matka"*).

---

## 5. Security & Escrow Architecture

- **Authentication:** OAuth2 Password Bearer flow issuing signed JWT tokens (HMAC-SHA256) with role-based access control (RBAC).
- **Payment Escrow (Razorpay Route):** Buyer payment is captured into an escrow hold at checkout. Funds are automatically disbursed to the artisan's verified bank account upon delivery confirmation.
- **Sensitive Data & Webhook Security:** Webhook payloads from Razorpay and Shiprocket are cryptographically verified using HMAC secret signatures.

---

## 6. Offline & Low-Connectivity Strategy

- **TanStack Query Caching:** Cached API responses allow instant screen rendering even on 2G/3G networks.
- **Product Media Lifecycle:** Current captures remain in local app/browser cache and are not uploaded or persisted across devices. Upload retry and abandoned-media cleanup are not implemented; add them with product saving.
- **Image Disk Caching:** `expo-image` caches decoded bitmaps to disk, ensuring smooth catalog browsing in offline or weak-signal areas.
