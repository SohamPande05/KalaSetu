/**
 * KalaSetu — User, Artisan & Buyer Types
 * Maps to ER Diagram: USERS → ARTISANS / BUYERS
 */

// ──────────────────────────────────────────
// Base User (maps to USERS table)
// ──────────────────────────────────────────

export type UserRole = 'artisan' | 'buyer' | 'admin';

export interface User {
  id: string;
  phone: string;
  email: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// ──────────────────────────────────────────
// Artisan Profile (maps to ARTISANS table)
// ──────────────────────────────────────────

export interface Artisan {
  id: string;
  user_id: string;
  name: string;
  craft_type: string;
  location: ArtisanLocation;
  language: string;
  experience_years: number;
  story: string | null;
  story_audio_url: string | null;
  technique: string | null;
  materials: string[];
  tradition: string | null;
  is_verified: boolean;
  gi_tag_status: boolean;
  community_members: number;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArtisanLocation {
  state: string;
  district: string;
  village?: string;
}

/** Lightweight artisan card for lists and search results */
export interface ArtisanSummary {
  id: string;
  name: string;
  craft_type: string;
  location: ArtisanLocation;
  avatar_url: string | null;
  is_verified: boolean;
  experience_years: number;
  products_count: number;
}

// ──────────────────────────────────────────
// Buyer Profile (maps to BUYERS table)
// ──────────────────────────────────────────

export type BusinessType = 'individual' | 'boutique' | 'retailer' | 'exporter' | 'hotel' | 'ngo' | 'other';

export interface Buyer {
  id: string;
  user_id: string;
  business_name: string | null;
  business_type: BusinessType;
  location: string | null;
  requirements: string | null;
  created_at: string;
  updated_at: string;
}

/** Lightweight buyer reference used in orders/inquiries */
export interface BuyerSummary {
  id: string;
  business_name: string | null;
  business_type: BusinessType;
  location: string | null;
}
