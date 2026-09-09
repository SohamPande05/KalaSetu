/**
 * KalaSetu — Craft Categories Constant
 * Extracted from artisan-registration.tsx
 * Single source of truth for craft types used across the app
 */

export interface CraftOption {
  value: string;
  label: string;
  icon: string; // MaterialCommunityIcons name
}

export const CRAFT_CATEGORIES: CraftOption[] = [
  { value: 'pottery', label: 'Pottery & Terracotta Craft', icon: 'pot-outline' },
  { value: 'handloom', label: 'Handloom & Weaving', icon: 'silk' },
  { value: 'jewellery', label: 'Traditional Jewellery', icon: 'diamond-stone' },
  { value: 'wood', label: 'Wood Carving & Marquetry', icon: 'tree' },
  { value: 'metal', label: 'Metal Craft & Brassware', icon: 'anvil' },
  { value: 'embroidery', label: 'Embroidery & Needlecraft', icon: 'needle' },
  { value: 'painting', label: 'Folk Painting (Madhubani / Warli)', icon: 'palette' },
  { value: 'leather', label: 'Leather Craft', icon: 'briefcase-outline' },
  { value: 'bamboo', label: 'Bamboo & Cane Weaving', icon: 'leaf' },
  { value: 'stone', label: 'Stone Craft & Sculpting', icon: 'cube-outline' },
  { value: 'other', label: 'Other Traditional Craft', icon: 'hand-heart' },
];

export const EXPERIENCE_OPTIONS = [
  { value: 'less-1', label: 'Less than 1 year (New Learner)' },
  { value: '1-3', label: '1–3 years' },
  { value: '3-5', label: '3–5 years' },
  { value: '5-10', label: '5–10 years' },
  { value: '10+', label: '10+ years (Master Craftsperson)' },
] as const;

/** Get display label for a craft value */
export function getCraftLabel(value: string): string {
  return CRAFT_CATEGORIES.find(c => c.value === value)?.label ?? value;
}

/** Get icon name for a craft value */
export function getCraftIcon(value: string): string {
  return CRAFT_CATEGORIES.find(c => c.value === value)?.icon ?? 'hand-heart';
}
