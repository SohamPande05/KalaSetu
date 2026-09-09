/**
 * KalaSetu — Order & Fulfillment Types
 * Covers the full order lifecycle: New → Preparing → Shipped → Completed
 */

// ──────────────────────────────────────────
// Order
// ──────────────────────────────────────────

export type OrderStatus = 'new' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  order_number: string; // e.g. "KALA-ORD-4091"
  artisan_id: string;
  buyer_id: string;
  product_id: string;
  quote_id: string | null;
  product_name: string;
  product_image_url: string | null;
  quantity: number;
  unit_price: number;
  total_amount: number;
  escrow_amount: number;
  status: OrderStatus;
  buyer_name: string;
  buyer_business: string | null;
  buyer_location: string | null;
  shipping: ShippingDetails | null;
  packing_checklist: PackingItem[];
  timeline: OrderTimelineEvent[];
  created_at: string;
  updated_at: string;
}

/** Lightweight order for list views */
export interface OrderSummary {
  id: string;
  order_number: string;
  product_name: string;
  product_image_url: string | null;
  buyer_name: string;
  quantity: number;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
}

// ──────────────────────────────────────────
// Shipping & Tracking
// ──────────────────────────────────────────

export interface ShippingDetails {
  tracking_id: string;        // e.g. "DEL-BOM-883921"
  courier: string;            // e.g. "Delhivery"
  dispatch_date: string | null;
  estimated_delivery: string | null;
  delivered_date: string | null;
  tracking_url: string | null;
}

// ──────────────────────────────────────────
// Packing Checklist
// ──────────────────────────────────────────

export interface PackingItem {
  id: string;
  label: string;
  description: string;
  is_completed: boolean;
}

// ──────────────────────────────────────────
// Order Timeline Events
// ──────────────────────────────────────────

export type TimelineEventType = 'placed' | 'confirmed' | 'preparing' | 'quality_check' | 'dispatched' | 'in_transit' | 'delivered' | 'payment_released';

export interface OrderTimelineEvent {
  type: TimelineEventType;
  label: string;
  timestamp: string | null;
  is_completed: boolean;
  is_active: boolean;
}

// ──────────────────────────────────────────
// Earnings / Payout
// ──────────────────────────────────────────

export type PayoutStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Payout {
  id: string;
  artisan_id: string;
  order_id: string;
  amount: number;
  status: PayoutStatus;
  upi_id: string | null;
  bank_account: string | null;
  processed_at: string | null;
  created_at: string;
}

export interface EarningsSummary {
  total_balance: number;
  pending_escrow: number;
  total_paid_out: number;
  this_month: number;
  last_month: number;
  total_orders_completed: number;
}
