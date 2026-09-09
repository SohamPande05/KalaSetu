# KalaSetu — System Architecture

## 1. High-Level Architecture Overview

KalaSetu follows a modern, decoupled architecture centered around a React Native mobile application and a Supabase backend-as-a-service (BaaS).

```mermaid
graph TD
    Client[Mobile App<br>React Native + Expo]
    
    subgraph Supabase Platform
        Auth[Supabase Auth]
        API[PostgREST API<br>Auto-generated REST/GraphQL]
        DB[(PostgreSQL DB<br>+ pgvector)]
        Storage[Supabase Storage<br>S3-compatible]
        Realtime[Supabase Realtime]
        Edge[Edge Functions<br>Deno]
    end
    
    subgraph External Services
        AI[Google Cloud Vision / Gemini API]
        Notifications[Expo Push Notifications]
    end

    Client -->|Authenticates| Auth
    Client -->|Reads/Writes Data| API
    Client -->|Uploads/Fetches Images| Storage
    Client -->|Listens for updates| Realtime
    
    API --> DB
    Auth --> DB
    
    Client -->|Triggers complex logic| Edge
    Storage -->|Webhooks| Edge
    
    Edge -->|AI Processing| AI
    Edge -->|Sends Notifications| Notifications
```

## 2. Frontend Architecture (React Native)

The frontend is built with React Native and Expo, utilizing Expo Router for file-based navigation.

### 2.1 Component Hierarchy

```mermaid
graph TD
    App[Root Layout] --> Providers[App Providers<br>Auth, Theme, QueryClient]
    Providers --> Nav[Expo Router Navigation]
    
    Nav --> AuthStack[Auth Stack]
    Nav --> ArtisanTabs[Artisan Tab Stack]
    Nav --> CustomerTabs[Customer Tab Stack]
    
    ArtisanTabs --> AHome[Artisan Home]
    ArtisanTabs --> AProducts[Product Management]
    ArtisanTabs --> AProfile[Craft Passport]
    
    CustomerTabs --> CHome[Discovery Feed]
    CustomerTabs --> CSearch[Search]
    CustomerTabs --> CFavorites[Favorites]
```

### 2.2 State Management Architecture

We use a layered approach to state management:

1.  **Server State (TanStack Query):** Manages all asynchronous data fetching, caching, synchronization, and background updates from Supabase.
2.  **Shared Client State (Zustand):** Manages global synchronous state such as user authentication session, selected language, and theme preferences.
3.  **Local UI State (React `useState`):** Manages component-specific state like form inputs, modal visibility, or toggles.

### 2.3 Form Architecture

Forms (especially artisan registration and product adding) use:
-   **React Hook Form:** For performance (uncontrolled inputs) and complex validation logic.
-   **Zod:** For schema-based validation and type inference.

## 3. Backend Architecture (Supabase)

Supabase provides the entire backend infrastructure, eliminating the need for a custom Node.js/Python backend for MVP.

### 3.1 Data Flow

1.  **Client Request:** The mobile app uses `@supabase/supabase-js` to make requests.
2.  **PostgREST:** Supabase automatically exposes PostgreSQL tables as a RESTful API via PostgREST.
3.  **Authentication:** Requests are authenticated using JWTs issued by Supabase Auth.
4.  **Authorization (RLS):** PostgreSQL Row Level Security (RLS) policies enforce data access control at the database level. For example, an artisan can only update their own products.

### 3.2 Edge Functions

Supabase Edge Functions (written in TypeScript/Deno) handle logic that cannot or should not be executed on the client:
-   **AI Integration:** Calling external AI APIs (like Google Cloud Vision or Gemini) to classify crafts or translate text.
-   **Push Notifications:** Sending payloads to the Expo Push Notification service when inquiries are made.
-   **Complex Data Aggregation:** Scripts that need to summarize data across many tables efficiently.

## 4. Search & AI Architecture

### 4.1 MVP Search (PostgreSQL FTS)

For the MVP, we utilize PostgreSQL's built-in Full-Text Search.
-   **Implementation:** Create a generated `tsvector` column combining craft title, description, and artisan name. Create a GIN index on this column.
-   **Pros:** Zero extra infrastructure, strongly consistent with database.
-   **Cons:** Limited typo tolerance, complex multilingual configuration.

### 4.2 Future Search & Recommendations (pgvector)

To implement semantic search and recommendations:
1.  Text descriptions and image tags are embedded using an embedding model (e.g., via Edge Functions calling OpenAI/Cohere).
2.  Embeddings are stored in a `vector` column in PostgreSQL using the `pgvector` extension.
3.  Searches perform cosine similarity queries (`<=>`) against the `vector` column to find semantically related crafts.

## 5. Security Architecture

-   **Authentication:** Managed by Supabase Auth (Google OAuth, Phone/OTP).
-   **Data Security:** Strictly enforced via PostgreSQL Row Level Security (RLS). Clients connect directly to the DB, but RLS ensures they only see/modify permitted rows.
-   **API Keys:** Client keys are public (anon key). Service role keys are strictly kept within Edge Functions and never exposed to the client.

## 6. Offline / Low Connectivity Strategy

-   **Caching:** TanStack Query caches API responses. If a network request fails, the app serves the last known good state from the cache.
-   **Image Caching:** `expo-image` heavily caches images on disk, crucial for browsing the catalog on spotty networks.
-   **Optimistic Updates:** For actions like "favoriting" a craft, the UI updates immediately. If the network request fails, it rolls back gracefully.
