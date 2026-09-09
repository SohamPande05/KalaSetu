# KalaSetu — Testing Strategy

## 1. Overview

Testing ensures KalaSetu remains stable for artisans whose livelihoods depend on it. We follow a practical "Testing Pyramid" tailored for React Native + Expo.

## 2. Testing Pyramid

### 2.1 Static Analysis (Base)
-   **TypeScript:** Strict mode enabled. Catches type mismatches at compile time.
-   **ESLint:** Standard rules + React Native specific rules to catch common bugs (e.g., missing dependency arrays in hooks).
-   **Prettier:** Enforces formatting.
-   *Execution:* Runs continuously in editor and on every git commit.

### 2.2 Unit Testing
-   **Tools:** `Jest` + `@testing-library/react-native`.
-   **Focus Area:** 
    -   Utility functions (formatters, validators).
    -   Zustand state selectors.
    -   Complex React hooks (e.g., custom data fetching logic).
-   **Goal:** Fast, isolated tests for pure logic.

### 2.3 Component Integration Testing
-   **Tools:** `@testing-library/react-native`.
-   **Focus Area:**
    -   Form submissions (testing that validation works and submit is called).
    -   UI state changes (e.g., pressing "Favorite" toggles the icon).
-   **Goal:** Ensure components render correctly based on props and handle interactions. Mock network requests (Supabase).

### 2.4 End-to-End (E2E) Testing
-   **Tools:** `Maestro` (Preferred for Expo in 2026 due to simplicity and YAML-based syntax over Detox).
-   **Focus Area:** Critical user journeys on an actual emulator/device.
    -   Artisan Login → Create Product → View Dashboard.
    -   Customer Search → View Artisan → Send Inquiry.
-   **Goal:** Verify the app works holistically, simulating real user taps and network conditions.

## 3. QA / Manual Testing

Given the target demographic (rural artisans), automated tests cannot catch UX failures.

-   **Device Farm Testing:** Manually test on 2-3 physical low-end Android devices (e.g., Samsung Galaxy M series, budget Vivo/Oppo).
-   **Network Throttling:** Test core flows using Chrome DevTools/Charles Proxy to simulate 3G and offline scenarios.
-   **Accessibility:** Use Android TalkBack / iOS VoiceOver manually to ensure voice-first features are actually accessible.

## 4. CI/CD Integration

All automated tests will run in GitHub Actions (see CI/CD architecture).

```yaml
# Simplified GitHub Actions PR workflow
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - checkout
      - setup-node
      - npm install
      - npm run lint
      - npm run typecheck
      - npm run test:unit
```

E2E tests (Maestro) will run on EAS Build infrastructure on specific staging release tags, not on every PR, to save costs and time.
