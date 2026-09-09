/**
 * KalaSetu — Barrel export for all shared types
 * Usage: import { Product, Artisan, Order } from '@/types';
 */

export type { User, UserRole, Artisan, ArtisanLocation, ArtisanSummary, Buyer, BusinessType, BuyerSummary } from './user';
export type { Product, ProductStatus, ProductSummary, ProductImage, AIPricing, CostBreakdown, MarketComparison, Inventory, CraftCategory } from './product';
export type { Inquiry, InquiryStatus, InquirySummary, Quote, QuoteStatus, QuoteSummary } from './inquiry';
export type { Order, OrderStatus, OrderSummary, ShippingDetails, PackingItem, OrderTimelineEvent, TimelineEventType, Payout, PayoutStatus, EarningsSummary } from './order';
