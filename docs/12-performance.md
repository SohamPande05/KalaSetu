# KalaSetu — Performance Strategy

## 1. Context

KalaSetu's primary users (artisans) will likely use low-end Android devices (e.g., 2GB-4GB RAM, MediaTek/Unisoc processors) on intermittent 3G/4G networks. Performance is not a luxury; it is a critical accessibility feature.

## 2. React Native Optimization

### 2.1 List Rendering
-   **Rule:** Never use `ScrollView` for lists of products or artisans.
-   **Implementation:** Use `@shopify/flash-list` instead of standard `FlatList`. It is significantly more memory-efficient and performs better on low-end Android devices.
-   **Metric:** 60fps scrolling on a 3-year-old mid-range Android device.

### 2.2 Re-renders
-   **Rule:** Prevent cascading re-renders in large forms.
-   **Implementation:** 
    -   Use `React Hook Form` (uncontrolled inputs) for the Artisan Registration and Add Product screens.
    -   Use `Zustand` with atomic selectors to prevent global state from triggering app-wide re-renders.
    -   Enable `React Compiler` (currently configured in `app.json`) to automatically memoize components.

### 2.3 Animations
-   **Rule:** All continuous or heavy animations must run on the UI thread.
-   **Implementation:** Use `react-native-reanimated` (already configured). Avoid standard React Native `Animated` API for complex gestures (like the hero card swipe).

## 3. Network & Data Optimization

### 3.1 Caching (TanStack Query)
-   **Rule:** Never fetch data that hasn't changed.
-   **Implementation:** Configure TanStack Query with appropriate `staleTime` and `gcTime`.
    -   *Static data (Categories, Regions):* `staleTime: Infinity`
    -   *Feed/Discovery:* `staleTime: 5 minutes`
    -   *User Profile:* `staleTime: 30 minutes` (invalidate on edit)

### 3.2 Image Handling
Images are the heaviest assets in the app.
-   **Library:** Use `expo-image` exclusively.
-   **Thumbnails:** Never load a 4MB image into a list view. Request specific thumbnail sizes from Supabase Storage (e.g., `?width=400`).
-   **Format:** Request `WebP` format from the CDN.
-   **Placeholders:** Use `blurhash` strings stored in the database to show immediate low-res placeholders while the actual image loads.

## 4. App Size Optimization

-   **Rule:** Keep the initial download size small.
-   **Implementation:**
    -   Use EAS Build with Hermes engine enabled (compiles JS to optimized bytecode).
    -   Do not bundle heavy assets (like high-res background images) into the app binary. Serve them from CDN.
    -   Avoid massive libraries (e.g., use `date-fns` instead of `moment.js`).

## 5. Startup Time

-   **Goal:** Time to Interactive (TTI) < 3 seconds.
-   **Implementation:**
    -   Keep the Expo Router layout tree shallow initially.
    -   Defer heavy initialization (e.g., Analytics setup) until after the first frame has rendered.
    -   Utilize the native splash screen (`expo-splash-screen`) to mask JS initialization time gracefully.
