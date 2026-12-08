# KalaSetu — Database Design

## 1. Overview

The database is designed for PostgreSQL (via Supabase). It focuses on strict normalization, relational integrity, and utilizes Row Level Security (RLS) for access control.

## 2. Entity Relationship Diagram (Conceptual)

```mermaid
erDiagram
    USERS ||--o{ PROFILES : "has"
    PROFILES ||--o{ ARTISANS : "extends"
    ARTISANS ||--o{ PRODUCTS : "creates"
    CATEGORIES ||--o{ PRODUCTS : "categorizes"
    REGIONS ||--o{ ARTISANS : "locates"
    USERS ||--o{ FAVORITES : "saves"
    PRODUCTS ||--o{ FAVORITES : "saved_as"
    USERS ||--o{ INQUIRIES : "sends"
    ARTISANS ||--o{ INQUIRIES : "receives"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
```

## 3. Schema Definition

### 3.1 Users & Authentication

Authentication is handled by Supabase Auth (`auth.users`). We link this to a public `profiles` table.

#### Table: `profiles`
Stores basic user information for both customers and artisans.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, FK(`auth.users.id`) | Links to Supabase auth |
| `role` | ENUM | NOT NULL | 'artisan', 'customer', 'admin' |
| `full_name` | TEXT | | User's full name |
| `avatar_url` | TEXT | | URL to profile picture |
| `phone_number`| TEXT | UNIQUE | Contact number |
| `created_at` | TIMESTAMPTZ| DEFAULT now() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ| DEFAULT now() | Last update timestamp |

### 3.2 Artisan Profiles

#### Table: `artisans`
Extended profile information specific to artisans (The "Craft Passport").

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, FK(`profiles.id`) | Links to base profile |
| `craft_type_id` | UUID | FK(`categories.id`) | Primary craft category |
| `region_id` | UUID | FK(`regions.id`) | Location |
| `experience_years`| INTEGER | | Years of experience |
| `story` | TEXT | | Artisan's background/story |
| `story_audio_url` | TEXT | | URL to voice recording of story |
| `is_verified` | BOOLEAN | DEFAULT false | Admin verification status |
| `gi_tag_status` | BOOLEAN | DEFAULT false | Has Geographical Indication |
| `community_members`| INTEGER | DEFAULT 1 | Number of people supported |

### 3.3 Catalog Data

#### Table: `categories`
Craft categories (e.g., Pottery, Weaving, Woodwork).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | |
| `name_en` | TEXT | NOT NULL | English name |
| `name_hi` | TEXT | | Hindi name (optional) |
| `icon_name` | TEXT | | UI icon reference |

#### Table: `regions`
Geographical locations (States/Districts).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | |
| `state_name` | TEXT | NOT NULL | e.g., Maharashtra |
| `district_name` | TEXT | | e.g., Kolhapur |

### 3.4 Products

#### Table: `products`
Individual items listed by artisans.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | |
| `artisan_id` | UUID | NOT NULL, FK(`artisans.id`) | Maker of the product |
| `category_id` | UUID | NOT NULL, FK(`categories.id`) | |
| `title` | TEXT | NOT NULL | Product name |
| `description` | TEXT | | Detailed description |
| `price_min` | NUMERIC | | Price range start |
| `price_max` | NUMERIC | | Price range end |
| `materials` | TEXT[] | | Array of materials used |
| `voice_story_path` | TEXT | NULL | Private Supabase Storage object path for the retained product voice story |
| `status` | ENUM | DEFAULT 'active' | 'active', 'draft', 'sold_out' |
| `created_at` | TIMESTAMPTZ| DEFAULT now() | |
| `fts` | tsvector | Generated | Full-text search vector |

#### Table: `product_images`
Images associated with products.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | |
| `product_id` | UUID | NOT NULL, FK(`products.id`) | |
| `image_url` | TEXT | NOT NULL | Supabase Storage URL |
| `is_primary` | BOOLEAN | DEFAULT false | Main thumbnail image |
| `display_order`| INTEGER | DEFAULT 0 | Ordering |

### 3.5 Product Media Storage

The proposed Step 4 Storage setup uses private `product-images` and `product-audio` buckets. Each object path starts with the authenticated artisan's UUID (`<auth.uid()>/<product-id>/<file>`), and Storage policies limit reads, writes, updates, and deletes to that owner. Uploads are limited to 10 MB; images accept JPEG/PNG/WebP and audio accepts MP4/WebM.

The product voice story is retained with the product using `products.voice_story_path`; it is not a public URL. Product images also remain in private Storage. Public listing access and signed-URL delivery require a separate reviewed design before publishing. The incremental patch is [`step-4-product-media.sql`](../supabase/sql-editor/step-4-product-media.sql) and is not applied by this repository.

### 3.6 Interactions

#### Table: `inquiries`
Messages sent from customers to artisans regarding products.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | |
| `customer_id` | UUID | NOT NULL, FK(`profiles.id`) | Sender |
| `artisan_id` | UUID | NOT NULL, FK(`artisans.id`) | Recipient |
| `product_id` | UUID | FK(`products.id`) | (Optional) Related product |
| `message` | TEXT | NOT NULL | Inquiry content |
| `status` | ENUM | DEFAULT 'new' | 'new', 'read', 'replied' |
| `created_at` | TIMESTAMPTZ| DEFAULT now() | |

#### Table: `favorites`
Customer bookmarks for artisans or products.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | |
| `user_id` | UUID | NOT NULL, FK(`profiles.id`) | The user saving the item |
| `product_id` | UUID | FK(`products.id`) | (XOR with artisan_id) |
| `artisan_id` | UUID | FK(`artisans.id`) | (XOR with product_id) |
| `created_at` | TIMESTAMPTZ| DEFAULT now() | |

## 4. Row Level Security (RLS) Policies

Crucial for Supabase security. Examples:

-   **`profiles`**: Selectable by anyone. Updatable only by the user (`auth.uid() = id`).
-   **`artisans`**: Selectable by anyone. Updatable only by the artisan (`auth.uid() = id`).
-   **`products`**: Selectable by anyone if `status = 'active'`. Selectable by artisan regardless of status. Updatable only by `artisan_id = auth.uid()`.
-   **`inquiries`**: Selectable/Updatable only by the sender (`customer_id = auth.uid()`) or receiver (`artisan_id = auth.uid()`).

## 5. Search Indexes

```sql
-- Full Text Search Index for Products
ALTER TABLE products ADD COLUMN fts tsvector GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || coalesce(description, ''))) STORED;
CREATE INDEX products_fts_idx ON products USING GIN (fts);
```
