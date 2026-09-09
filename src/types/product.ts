/**
 * KalaSetu — Product & Catalog Types
 * Maps to ER Diagram: PRODUCTS → PRODUCT_IMAGES / AI_DATA / INVENTORY
 */

// ──────────────────────────────────────────
// Product (maps to PRODUCTS table)
// ──────────────────────────────────────────

export type ProductStatus = 'active' | 'draft' | 'sold_out';

export interface Product {
  id: string;
  artisan_id: string;
  name: string;
  category: string;
  material: string;
  price: number;
  price_min: number | null;
  price_max: number | null;
  description: string | null;
  story: string | null;
  story_audio_url: string | null;
  technique: string | null;
  dimensions: string | null;
  origin: string | null;
  status: ProductStatus;
  images: ProductImage[];
  created_at: string;
  updated_at: string;
}

/** Lightweight product card for lists and search results */
export interface ProductSummary {
  id: string;
  artisan_id: string;
  name: string;
  category: string;
  price_display: string; // e.g. "₹700 – ₹900"
  status: ProductStatus;
  primary_image_url: string | null;
  views: number;
  inquiries_count: number;
}

// ──────────────────────────────────────────
// Product Images (maps to PRODUCT_IMAGES table)
// ──────────────────────────────────────────

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  is_primary: boolean;
  display_order: number;
}

// ──────────────────────────────────────────
// AI Data / Pricing (maps to AI_DATA / PRICING table)
// ──────────────────────────────────────────

export interface AIPricing {
  id: string;
  product_id: string;
  suggested_price: number;
  confidence_score: number; // 0.0 – 1.0
  ai_summary: string | null;
  cost_breakdown: CostBreakdown | null;
  market_comparison: MarketComparison[] | null;
  generated_at: string;
}

export interface CostBreakdown {
  materials: number;
  labor: number;
  margin: number;
  total: number;
}

export interface MarketComparison {
  city: string;
  avg_price: number;
  demand_level: 'low' | 'medium' | 'high';
}

// ──────────────────────────────────────────
// Inventory (maps to INVENTORY table)
// ──────────────────────────────────────────

export interface Inventory {
  id: string;
  product_id: string;
  quantity: number;
  location: string | null;
  last_updated: string;
}

// ──────────────────────────────────────────
// Craft Category (reference data)
// ──────────────────────────────────────────

export interface CraftCategory {
  id: string;
  name_en: string;
  name_hi: string | null;
  name_mr: string | null;
  icon_name: string;
}
