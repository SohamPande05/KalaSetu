/**
 * KalaSetu — Spacing Design Tokens
 * 4px base unit grid system
 * Replaces all hardcoded padding/margin values across screens
 */

export const Spacing = {
  /** 2px — Hairline gaps */
  '0.5': 2,
  /** 4px — Tight inline spacing */
  '1': 4,
  /** 6px — Compact elements */
  '1.5': 6,
  /** 8px — Default inline spacing */
  '2': 8,
  /** 10px — Small padding */
  '2.5': 10,
  /** 12px — Form field internal padding */
  '3': 12,
  /** 14px — Small gaps */
  '3.5': 14,
  /** 16px — Standard padding */
  '4': 16,
  /** 20px — Section gaps */
  '5': 20,
  /** 24px — Card padding */
  '6': 24,
  /** 28px — Medium section spacing */
  '7': 28,
  /** 32px — Large section spacing */
  '8': 32,
  /** 40px — Major section breaks */
  '10': 40,
  /** 48px — Screen-level padding */
  '12': 48,
  /** 64px — Hero/banner heights */
  '16': 64,
  /** 80px — Bottom tab bar height */
  '20': 80,
  /** 96px — Large spacer */
  '24': 96,
} as const;

export const BorderRadius = {
  /** 4px — Subtle rounding */
  xs: 4,
  /** 8px — Small cards, badges */
  sm: 8,
  /** 12px — Standard cards */
  md: 12,
  /** 16px — Large cards, modals */
  lg: 16,
  /** 20px — Extra round panels */
  xl: 20,
  /** 24px — Pill-shaped elements */
  '2xl': 24,
  /** 9999px — Full circle/pill */
  full: 9999,
} as const;

export const IconSize = {
  /** 14px — Inline tiny icons */
  xs: 14,
  /** 16px — Small inline icons */
  sm: 16,
  /** 20px — Default icons */
  md: 20,
  /** 24px — Standard touchable icons */
  lg: 24,
  /** 28px — Emphasized icons */
  xl: 28,
  /** 32px — Large feature icons */
  '2xl': 32,
  /** 48px — Hero icons */
  '3xl': 48,
} as const;
