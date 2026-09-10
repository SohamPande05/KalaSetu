# KalaSetu — API Design

## 1. API Architecture Overview

KalaSetu utilizes a high-performance **Pure FastAPI** backend (Python 3.11+) with an asynchronous ASGI architecture (`uvicorn`). The API follows RESTful conventions for CRUD operations, paired with **FastAPI WebSockets** for real-time buyer–artisan messaging and negotiation.

All endpoints adhere to OpenAPI 3.1 standards with automatic interactive documentation generated at `/docs` (Swagger UI) and `/redoc`.

---

## 2. Authentication & Authorization

All protected routes require an `Authorization: Bearer <JWT>` header. The payload encodes `sub` (User ID), `role` (`artisan`, `customer`, `admin`), and expiration timestamps.

### 2.1 Auth Endpoints (`/api/v1/auth`)
* `POST /api/v1/auth/register` — Register new user (artisan or buyer).
* `POST /api/v1/auth/login` — OAuth2 password flow, returns `{ access_token, refresh_token, token_type }`.
* `POST /api/v1/auth/refresh` — Issue new access token using valid refresh token.
* `GET /api/v1/auth/me` — Return current authenticated user profile.

---

## 3. Artisan Endpoints (`/api/v1/artisans`)

* `GET /api/v1/artisans/{id}` — Get public Craft Passport (story, awards, GI tags, location, active products).
* `PUT /api/v1/artisans/profile` — Update artisan profile, craft story, and audio recording.
* `GET /api/v1/artisans/dashboard/stats` — Metrics overview (views, inquiries count, active orders, total payout).

---

## 4. Product Catalog Endpoints (`/api/v1/products`)

* `GET /api/v1/products` — Paginated list of active crafts with category, state, and price filters.
* `GET /api/v1/products/{id}` — Detailed product view with multi-angle photos, cost breakdown, and maker info.
* `POST /api/v1/products` — Create new craft listing (authenticated artisan).
* `PUT /api/v1/products/{id}` — Update existing product details or stock.
* `DELETE /api/v1/products/{id}` — Archive or delete craft listing.

---

## 5. Buyer Discovery Endpoints (`/api/v1/buyer`)

* `GET /api/v1/buyer/feed` — Curated seasonal collections, featured artisans, and GI-certified crafts.
* `GET /api/v1/buyer/explore-map` — Aggregated craft listings grouped by Indian states and craft traditions.
* `GET /api/v1/buyer/search` — Semantic natural language search powered by PostgreSQL `pgvector`.

---

## 6. Inquiries, Quotes & Real-Time Chat

### 6.1 REST Endpoints (`/api/v1/inquiries`, `/api/v1/quotes`)
* `POST /api/v1/inquiries` — Buyer sends custom or bulk inquiry for a craft.
* `GET /api/v1/inquiries` — List user's conversations (recipient or sender).
* `GET /api/v1/inquiries/{id}/messages` — Fetch historical chat and voice messages.
* `POST /api/v1/quotes` — Artisan issues formal quotation with unit pricing and bulk discounts.
* `POST /api/v1/quotes/{id}/accept` — Buyer accepts quote, initiating the checkout flow.

### 6.2 Real-Time In-App Messaging (WebSocket)
* **Endpoint:** `WS /ws/chat/{inquiry_id}`
* **Protocol:** Full-duplex JSON over WebSocket.
* **Authentication:** Token passed via query param `?token=<JWT>` or initial connection handshake.
* **Payload Example (Message Send):**
  ```json
  {
    "type": "message",
    "text": "Can you customize the basket with a natural cane lid?",
    "audio_url": null
  }
  ```
* **Payload Example (Voice Note):**
  ```json
  {
    "type": "voice_note",
    "audio_url": "https://cdn.kalasetu.in/audio/voice-reply-804.m4a",
    "duration_seconds": 18
  }
  ```

---

## 7. Orders & Escrow Checkout (`/api/v1/orders`)

* `POST /api/v1/orders/checkout` — Initiates Razorpay checkout, returns `razorpay_order_id`.
* `POST /api/v1/orders/verify-payment` — Verifies HMAC signature, locks funds into escrow.
* `GET /api/v1/orders/{id}` — Order details, packing checklist, shipping label status.
* `PATCH /api/v1/orders/{id}/status` — Status transitions (`Pending` ➔ `In Production` ➔ `Shipped` ➔ `Delivered`).
* `POST /api/v1/orders/{id}/release-payout` — Disburses escrow funds directly to artisan's bank account.

---

## 8. Sahayak AI Endpoints (`/api/v1/ai`)

* `POST /api/v1/ai/transcribe` — Accepts uploaded audio (`.m4a`/`.wav`), invokes **Sarvam AI (Saaras ASR)**, returns Marathi/Hindi text transcript.
* `POST /api/v1/ai/generate-listing` — Sends photos + voice transcript to **Google Gemini 2.5 Flash**, returns structured listing JSON.
* `POST /api/v1/ai/recommend-price` — Evaluates materials, labor hours, and historical market data with **XGBoost**, returns recommended price range.

---

## 9. Webhooks (`/api/v1/webhooks`)

* `POST /api/v1/webhooks/razorpay` — Listens for `payment.captured` and `refund.processed`.
* `POST /api/v1/webhooks/shiprocket` — Listens for `order.dispatched`, `order.in_transit`, and `order.delivered`.
