# KalaSetu — API Design

## 1. API Architecture Overview

KalaSetu utilizes **Supabase PostgREST** as its primary API layer. This means we do not write manual Express/Node.js endpoints for standard CRUD operations. The database schema directly dictates the RESTful API, secured by PostgreSQL Row Level Security (RLS).

For complex operations (e.g., third-party integrations, AI calls, secure server-side logic), we use **Supabase Edge Functions**.

## 2. Standard Data Operations (PostgREST)

The client uses the `@supabase/supabase-js` library.

### 2.1 Artisans

*   **Get Artisan Profile:** `supabase.from('artisans').select('*, profiles(*)').eq('id', artisanId)`
    *   *Purpose:* Fetch public Craft Passport data.
    *   *Auth:* Public (RLS allows select for all).
*   **Update Profile:** `supabase.from('artisans').update({ story, experience_years }).eq('id', currentUserId)`
    *   *Auth:* Requires matching `auth.uid()`.

### 2.2 Products

*   **List Products (Discovery):** `supabase.from('products').select('*, product_images(*), artisans(profiles(full_name))').eq('status', 'active')`
    *   *Purpose:* Fetch feed of active crafts.
    *   *Auth:* Public.
*   **Create Product:** `supabase.from('products').insert({ title, description, category_id, artisan_id })`
    *   *Auth:* Requires `auth.uid()` matching `artisan_id`.
*   **Search Products:** `supabase.from('products').select('*').textSearch('fts', query)`
    *   *Purpose:* Full-text search via PostgreSQL `tsvector`.

### 2.3 Inquiries

*   **Send Inquiry:** `supabase.from('inquiries').insert({ artisan_id, product_id, message, customer_id: auth.uid() })`
    *   *Auth:* Requires authenticated customer.
*   **List Inquiries (Artisan view):** `supabase.from('inquiries').select('*, profiles(full_name, phone_number)').eq('artisan_id', auth.uid())`
    *   *Auth:* Only recipient can view.

## 3. Edge Functions (Custom APIs)

Edge functions are deployed to Supabase and written in TypeScript/Deno.

### 3.1 `POST /functions/v1/process-image`
*   **Purpose:** Triggered via webhook when a new image is uploaded to Storage. Generates thumbnails and extracts metadata.
*   **Auth:** Requires service role key (called internally by Supabase).
*   **Payload:** Storage object metadata.

### 3.2 `POST /functions/v1/notify-inquiry`
*   **Purpose:** Triggered via database webhook when a new row is inserted into `inquiries`. Sends an Expo Push Notification to the artisan.
*   **Auth:** Internal webhook.
*   **Payload:** Inquiry details.

### 3.3 `POST /functions/v1/analyze-craft-ai` (Post-MVP)
*   **Purpose:** Analyzes an uploaded craft photo using Google Cloud Vision / Gemini to suggest categories and tags.
*   **Auth:** Requires authenticated artisan session.
*   **Payload:** `{ image_url: string }`
*   **Response:** `{ suggested_category: string, tags: string[] }`

## 4. Error Handling Strategy

All API calls via `supabase-js` return a standard `{ data, error }` tuple.

```typescript
const { data, error } = await supabase.from('products').select();
if (error) {
  // 1. Log to Sentry
  // 2. Map to user-friendly message
  // 3. Display Toast
}
```

Standard PostgREST error codes (e.g., `42501` for RLS violations) will be mapped to generic "Access Denied" or "Please log in" messages on the frontend.
