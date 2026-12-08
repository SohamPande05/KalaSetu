# KalaSetu — Security Architecture

## 1. Overview

KalaSetu's security architecture relies heavily on PostgreSQL Row Level Security (RLS) provided by Supabase, secure authentication flows, and strict API access controls.

## 2. Authentication & Authorization

### 2.1 Identity Provider (Supabase Auth)
-   **Artisans:** Primary login via Phone Number + OTP. Fallback to Google OAuth.
-   **Customers:** Primary login via Google OAuth.
-   **Session Management:** Handled by `@supabase/supabase-js` using secure AsyncStorage in React Native. Tokens are automatically refreshed.

### 2.2 Row Level Security (RLS)

RLS is the core defense mechanism. All tables default to `ENABLE ROW LEVEL SECURITY`.

| Table | Policy Rule |
|---|---|
| `profiles` | **Select:** `true` (Publicly readable)<br>**Update:** `auth.uid() = id` (Only owner can update) |
| `artisans` | **Select:** `true` (Publicly readable)<br>**Update:** `auth.uid() = id` (Only owner) |
| `products` | **Select:** `status = 'active' OR artisan_id = auth.uid()`<br>**Insert/Update/Delete:** `artisan_id = auth.uid()` |
| `inquiries` | **Select:** `customer_id = auth.uid() OR artisan_id = auth.uid()`<br>**Insert:** `customer_id = auth.uid()` |
| `favorites` | **Select/Insert/Delete:** `user_id = auth.uid()` |

*Note: Admins will be granted elevated privileges via custom PostgreSQL roles or a designated `is_admin` claim in the JWT.*

## 3. Data Protection

### 3.1 Personal Identifiable Information (PII)
-   Phone numbers are stored in `profiles` and `auth.users`.
-   **Rule:** Phone numbers must NOT be publicly exposed in the app unless the artisan explicitly opts-in to display it on their Craft Passport for direct WhatsApp contact.
-   Customer phone numbers are never exposed to artisans (inquiries happen via in-app UI or masked routing).

### 3.2 Product Media Security
-   The proposed product image and audio buckets are private; the Step 4 patch does not change existing buckets.
-   Storage policies scope object reads and writes to the authenticated owner UUID in the first path segment. A restrictive owner guard also constrains permissive policies already present on `storage.objects`.
-   Product audio is retained in the private bucket and referenced by `products.voice_story_path`, not a public URL. Public product-image delivery needs a separate reviewed design.
-   The patch has not been applied, and the app does not upload media yet. Verify live bucket settings and all existing Storage policies before deployment.

## 4. API & Application Security

-   **Environment Variables:** Supabase `URL` and `ANON_KEY` are safely embedded in the React Native bundle. The `SERVICE_ROLE_KEY` is strictly kept out of the frontend and only used in Edge Functions.
-   **Input Validation:** All forms (Registration, Product Add) use **Zod** schemas for strict client-side validation to prevent malformed data. PostgREST handles SQL injection prevention automatically.
-   **Rate Limiting:** Handled automatically by Supabase API gateway to prevent DDoS or spam (e.g., spamming the `inquiries` endpoint).

## 5. Admin Panel Security

-   The admin panel (when built) will exist as a separate web application.
-   Access is governed by checking `(auth.jwt() ->> 'role') = 'admin'`.

## 6. Security Audit Checklist (Pre-Launch)

- [ ] All tables have RLS enabled.
- [ ] No table has a generic `true` policy for INSERT/UPDATE/DELETE.
- [ ] `SERVICE_ROLE_KEY` is not present anywhere in the Expo codebase.
- [ ] Expo OTA updates (`eas update`) are signed and verified.
- [ ] Zod schemas strictly define max lengths for text fields (preventing payload bloat).
