# KalaSetu — AI / ML Research & Strategy

## 1. Core Philosophy

AI must genuinely empower the artisan by reducing physical friction (voice input, automatic translation, fair pricing) and empower the buyer by enhancing cultural discovery (semantic natural language search, maker audio storytelling). **Every AI model in KalaSetu solves a specific human barrier.**

---

## 2. Model Selection & Architecture

### 2.1 Speech-to-Text (ASR) — Sarvam AI (Saaras)
* **Problem:** Rural Indian artisans speak Marathi, Hindi, and regional dialects with local accents. Conventional Western ASR models (e.g. baseline Whisper) frequently misinterpret vernacular terms, local craft idioms, and village speech cadence.
* **Selected Technology:** **Sarvam AI (Saaras ASR)**.
* **Why Sarvam AI:** Built specifically for Indian languages with state-of-the-art benchmarks in Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, and Kannada. Capable of handling code-mixed speech (Hinglish/Marathish) and background ambient noise common in rural workshops.
* **Role:** Transcribes artisan spoken product descriptions and audio voice replies in real time.

### 2.2 Multilingual Translation — Sarvam AI (Mayura)
* **Problem:** Artisans narrate their craft stories and answer buyer inquiries in Marathi or Hindi, whereas urban and international buyers require English.
* **Selected Technology:** **Sarvam AI (Mayura Translation Engine)**.
* **Why:** Delivers culturally nuanced translations that preserve traditional craft terminologies (e.g., *विणकाम*, *मातीचे काम*, *पारंपारिक रंग*) rather than performing awkward literal translations.
* **Role:** Provides synchronized English subtitles for artisan voice notes and auto-translates buyer inquiries into regional text/audio.

### 2.3 Multimodal Vision & Story Extraction — Google Gemini 2.5 Flash
* **Problem:** Rural artisans cannot format, tag, or write comprehensive e-commerce listings.
* **Selected Technology:** **Google Gemini 2.5 Flash**.
* **Why:** High-speed, cost-effective multimodal vision and reasoning. It simultaneously inspects craft photographs (identifying materials, shape, color, and technique) and the Sarvam ASR transcript to produce structured JSON containing:
  - English Title & Marathi Subtitle
  - Categorization & Craft Technique (e.g., Twill Weave, Hand-Fired Clay)
  - Materials Used (e.g., Wild River Bamboo, Natural Ochre)
  - Dimensions & Care Instructions
  - Culturally rich, authentic craft story
* **Role:** Powers the 5-step AI product creation flow in `src/app/(artisan)/products/`.

### 2.4 Fair Price Prediction & Guiding Shield — XGBoost
* **Problem:** Artisans often undercharge due to lack of market data, while middlemen capture 60–80% margins. Conversely, overpricing dampens buyer demand.
* **Selected Technology:** **XGBoost (Extreme Gradient Boosting)** combined with the **AI Guiding Shield formula**:
  $$\text{Fair Price} = \text{Raw Materials} + (\text{Labor Hours} \times \text{Fair Wage Index}) + \text{Packaging/Logistics} + \text{Artisan Margin (20-30\%) }$$
* **Why XGBoost:** Highly interpretable gradient boosting model that predicts fair market clearing prices using structured tabular features:
  - Historical sales of similar craft categories
  - Seasonal festival cycles (e.g. Diwali festive terracotta spike)
  - Geographic origin & artisan experience years
  - Current raw material index prices
* **Role:** Generates the itemized cost breakdown and recommended price range in `price-recommendation.tsx`.

### 2.5 Semantic Natural Language Search — PostgreSQL pgvector
* **Problem:** Buyers use natural language, descriptive phrases, or English queries (e.g. *"traditional clay water cooler"* or *"eco-friendly wedding favor"*), which fail against standard keyword search when products are listed with vernacular titles.
* **Selected Technology:** **pgvector extension in PostgreSQL 16**.
* **Why:** Stores 768-dimensional dense vector embeddings generated from craft descriptions, materials, and tags directly inside PostgreSQL without requiring an external vector database like Pinecone.
* **Role:** Powers buyer discovery and search queries in `src/app/(customer)/explore.tsx`.

---

## 3. Summary of AI Technology Stack

| Capability | Model / Engine | Provider / Framework | Key Metric / SLA |
|:---|:---|:---|:---|
| **Vernacular Speech Recognition (ASR)** | **Saaras ASR** | Sarvam AI | < 2s audio latency, > 92% Marathi/Hindi accuracy |
| **Multilingual Translation** | **Mayura Translation** | Sarvam AI | Nuanced craft terminology preservation |
| **Multimodal Craft Extraction** | **Gemini 2.5 Flash** | Google Cloud Vertex AI | Structured JSON output in < 3 seconds |
| **Fair Price Prediction** | **XGBoost Regression** | Python Scikit-learn / XGBoost | Interpretable feature importance & confidence score |
| **Semantic Natural Language Search** | **pgvector** | PostgreSQL 16 | Sub-50ms vector cosine similarity lookup |
