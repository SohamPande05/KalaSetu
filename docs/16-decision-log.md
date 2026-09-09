# KalaSetu — Decision Log

This log records major technical and product decisions made during the architecture phase.

## 1. Backend Service: Supabase vs Firebase

-   **Decision:** Use Supabase.
-   **Context:** KalaSetu requires a backend for authentication, data storage, and file storage. Both Firebase and Supabase are strong candidates for React Native apps.
-   **Options considered:** Supabase (PostgreSQL), Firebase (NoSQL), Custom Node.js/Express backend.
-   **Chosen option:** Supabase.
-   **Reason:** KalaSetu's data model is highly relational (Artisans belong to Regions and Categories; Products belong to Artisans and Categories). PostgreSQL handles this naturally with joins. Supabase also offers flat pricing tiers, which is crucial for a social-impact project to avoid surprise bills.
-   **Tradeoffs:** Firebase has slightly better offline synchronization capabilities out-of-the-box for React Native.
-   **Future reconsideration criteria:** If offline-first capabilities become the absolute highest priority and TanStack Query caching proves insufficient.

## 2. State Management: Zustand vs Redux

-   **Decision:** Use Zustand for global client state.
-   **Context:** Need a way to manage auth state, selected language, and UI toggles across the app.
-   **Options considered:** Zustand, Redux Toolkit, Context API.
-   **Chosen option:** Zustand.
-   **Reason:** Zustand has zero boilerplate, tiny bundle size, and excellent performance. It is much easier to set up and maintain for a small development team than Redux. Context API alone leads to re-render issues in complex apps.
-   **Tradeoffs:** Less rigid structure than Redux, which can be a drawback if the team grows to 10+ developers.
-   **Future reconsideration criteria:** If state transitions become extremely complex (e.g., building a full offline-first sync engine).

## 3. Server State: TanStack Query

-   **Decision:** Use TanStack Query (React Query) for all API data fetching.
-   **Context:** Fetching data from Supabase requires handling loading states, errors, caching, and refetching.
-   **Options considered:** Standard `useEffect` + `useState`, Redux RTK Query, TanStack Query.
-   **Chosen option:** TanStack Query.
-   **Reason:** It is the industry standard. It eliminates boilerplate, provides automatic caching (essential for our offline mitigation strategy), and handles background refetching gracefully.
-   **Tradeoffs:** Adds another library dependency.
-   **Future reconsideration criteria:** N/A.

## 4. Search Strategy: MVP vs Scale

-   **Decision:** Use PostgreSQL Full-Text Search for MVP; plan migration to Meilisearch for scale.
-   **Context:** Customers need to search for crafts. Artisans might misspell words or use regional languages.
-   **Options considered:** Postgres FTS, Supabase pgvector (Semantic), Meilisearch, Algolia.
-   **Chosen option:** Postgres FTS initially.
-   **Reason:** Algolia is too expensive. Meilisearch requires setting up external infrastructure (even though it's excellent). Postgres FTS is free, built-in, and requires zero maintenance. It is sufficient for launching and validating the MVP.
-   **Tradeoffs:** Postgres FTS has poor typo tolerance and complex multilingual setup.
-   **Future reconsideration criteria:** Reconsider immediately when catalog exceeds ~10,000 items or user feedback indicates search is failing due to typos.

## 5. UI Architecture: Unified Design Tokens

-   **Decision:** Consolidate all inline styles into a central token system (`constants/colors.ts`, `theme.ts`).
-   **Context:** Current codebase has multiple inline `COLORS` definitions across different screens, leading to visual inconsistency and maintenance nightmares.
-   **Options considered:** NativeWind (Tailwind for RN), Tamagui, standard StyleSheet with central tokens.
-   **Chosen option:** Standard StyleSheet with central tokens.
-   **Reason:** The project already uses `StyleSheet`. Introducing NativeWind now requires babel config changes and learning a new utility class system. Standard StyleSheets are performant and adequate if tokens are centralized.
-   **Tradeoffs:** Slower to style brand-new components compared to utility classes like Tailwind.
-   **Future reconsideration criteria:** If styling velocity becomes a major bottleneck.

## 6. Image Handling: expo-image

-   **Decision:** Use `expo-image` exclusively over React Native's built-in `<Image>`.
-   **Context:** The app is highly visual and targets low-end networks.
-   **Options considered:** `react-native/Image`, `expo-image`, `react-native-fast-image`.
-   **Chosen option:** `expo-image`.
-   **Reason:** It supports modern formats (WebP), blurhash placeholders, and aggressive disk caching. It is actively maintained by the Expo team.
-   **Tradeoffs:** None significant.
-   **Future reconsideration criteria:** N/A.
