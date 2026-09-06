# 🪔 KalaSetu (कलासेतू)

**KalaSetu** (meaning "Bridge of Art" in Sanskrit) is a mobile platform designed to bridge the digital divide for rural Indian artisans. It empowers craftspeople—like bamboo weavers, potters, and textile workers—to effortlessly create a digital identity, manage their catalog, and connect directly with global buyers using a voice-first, highly accessible interface.

![KalaSetu Banner](https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1200&h=400&auto=format&fit=crop)

## ✨ Core Features

*   **🗣️ Voice-First Accessibility:** Built with rural artisans in mind, featuring native Marathi audio support and voice-dictated interactions to eliminate typing barriers.
*   **📜 Digital Craft Passport:** A beautifully designed, shareable digital identity card for artisans. Includes QR code sharing, GI Tag authentication, and embedded audio stories.
*   **🍱 Organic Bento UI:** A warm, earth-derived design system (terracotta, bamboo, clay colors) utilizing soft bento-grid layouts instead of cold tech metaphors.
*   **📊 Artisan Dashboard:** A simple, scannable home screen for artisans to view active orders, catalog size, new inquiries, and track monthly earnings.
*   **🛍️ Customer Discovery:** A dedicated buyer flow allowing customers to discover authentic, handmade crafts directly from the source.

## 📱 Screens Built

*   `artisan-login.tsx` / `customer-login.tsx` - Beautifully stacked hero card onboarding.
*   `artisan-registration.tsx` - Voice-assisted, easy-to-use registration form.
*   `creating-passport.tsx` - Engaging, pulsating "pottery wheel" loading state.
*   `craft-passport.tsx` - The digital identity card featuring native OS sharing and animated voice toasts.
*   `artisan-home.tsx` - The main dashboard with AI insights, activity feeds, and statistics.

## 🚀 Tech Stack

*   **Framework:** [React Native](https://reactnative.dev/) & [Expo](https://expo.dev/)
*   **Routing:** Expo Router (File-based routing)
*   **Animations:** `react-native-reanimated` & core `Animated` API for micro-interactions
*   **Icons:** `@expo/vector-icons` (MaterialCommunityIcons)

## 🛠️ Local Development

### Prerequisites
*   Node.js (v18+)
*   npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/SohamPande05/KalaSetu.git
   cd KalaSetu
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start
   ```

4. Press `w` to open in web browser, or use the **Expo Go** app on your phone to scan the QR code and view it natively!

## 🎨 Design System

KalaSetu strictly follows the **Stitch Design Language**:
*   **Primary:** Terracotta (`#9F3C16`)
*   **Secondary:** Sage Green (`#3F665C`)
*   **Backgrounds:** Warm Sand (`#FFF8F5`)
*   **Typography:** Playfair Display (Headings) & Plus Jakarta Sans (Body) - *Note: Fallback to system serif/sans-serif in standard dev.*

---
*Built with ❤️ for the artisans of India.*
