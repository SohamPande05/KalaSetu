# KalaSetu — Search Strategy

## 1. The Search Problem in KalaSetu

Search is a critical discovery mechanism for customers. The challenge involves:
-   **Multilingual content:** Artisans may name products in regional languages or transliterated English (e.g., "Diya", "Matka", "Saree").
-   **Typos:** Customers frequently misspell traditional terms.
-   **Scale:** MVP will have < 5,000 products, but the system must eventually scale to 100,000+.

## 2. Evaluation of Search Technologies (2026)

Based on our research, here is the comparison of standard 2026 search engines:

| Engine | Setup Complexity | Typo Tolerance | Multilingual | Cost / Hosting |
|---|---|---|---|---|
| **PostgreSQL FTS** | Low (Built-in) | Poor (Requires extensions) | Manual config required | Free (Included in Supabase) |
| **Meilisearch** | Medium | Excellent | Automatic (100+ langs) | ~$30/mo (Cloud) or Self-host |
| **Typesense** | Medium | Excellent | Manual per field | ~$20/mo (Cloud) or Self-host |
| **Algolia** | Low | Excellent | Good | Expensive at scale |

## 3. Recommended Strategy

We will adopt a **phased approach** to balance cost and performance.

### Phase 1: MVP (PostgreSQL Full-Text Search)

For the initial launch, adding a dedicated search cluster (Meilisearch/Typesense) is over-engineering. We will use Supabase's built-in PostgreSQL Full-Text Search.

**Implementation:**
1.  Add a `tsvector` column to the `products` table.
2.  Generate the vector automatically using a trigger or computed column, combining `title`, `description`, and `materials`.
3.  Use the `.textSearch()` modifier in the Supabase JS client.

*Tradeoff:* Minimal typo tolerance and strict keyword matching. This is acceptable for MVP scale where category browsing will be the primary discovery method.

### Phase 2: Scale (Meilisearch)

Once the catalog exceeds ~10,000 items, or search analytics show high "no results found" rates due to typos/language gaps, we will migrate to **Meilisearch**.

**Why Meilisearch?**
As of 2026, Meilisearch offers the best "out-of-the-box" multilingual support and language auto-detection, which is critical for an Indian context where queries blend English and regional terms.

**Implementation:**
1.  Deploy Meilisearch (via Meilisearch Cloud or Railway/Render).
2.  Set up Supabase Database Webhooks on the `products` table.
3.  When a product is inserted/updated/deleted, an Edge Function syncs the change to the Meilisearch index.
4.  The frontend React Native app queries Meilisearch directly using their search-only API key.

### Phase 3: Semantic (Supabase pgvector)

If "intent-based" search becomes necessary (e.g., searching for "something to hold water" and finding "clay pots"), we will implement semantic search using `pgvector` alongside the keyword search.
