/**
 * KalaSetu — Inquiry & Quote Types
 * Maps to ER Diagram: INQUIRIES (buyer → product → artisan)
 */

// ──────────────────────────────────────────
// Inquiry (maps to INQUIRIES table)
// ──────────────────────────────────────────

export type InquiryStatus = 'new' | 'read' | 'replied' | 'quoted' | 'closed';

export interface Inquiry {
  id: string;
  buyer_id: string;
  product_id: string;
  artisan_id: string;
  quantity: number;
  message: string;
  voice_message_url: string | null;
  status: InquiryStatus;
  buyer_name: string | null;
  buyer_business: string | null;
  buyer_location: string | null;
  product_name: string | null;
  product_image_url: string | null;
  created_at: string;
  updated_at: string;
}

/** Lightweight inquiry for list views */
export interface InquirySummary {
  id: string;
  buyer_name: string;
  buyer_business: string | null;
  product_name: string;
  product_image_url: string | null;
  quantity: number;
  status: InquiryStatus;
  has_voice_note: boolean;
  created_at: string;
}

// ──────────────────────────────────────────
// Quote (artisan's response to an inquiry)
// ──────────────────────────────────────────

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';

export interface Quote {
  id: string;
  inquiry_id: string;
  artisan_id: string;
  buyer_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  delivery_days: number;
  notes: string | null;
  voice_note_url: string | null;
  terms_accepted: boolean;
  status: QuoteStatus;
  valid_until: string | null;
  created_at: string;
}

/** Quote summary for confirmation/sent screens */
export interface QuoteSummary {
  id: string;
  product_name: string;
  buyer_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  delivery_days: number;
  status: QuoteStatus;
}
