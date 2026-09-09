/**
 * KalaSetu — Barrel export for all shared constants & design tokens
 * Usage: import { Colors, CRAFT_CATEGORIES, LANGUAGES, INDIAN_STATES, Spacing, Typography } from '@/constants';
 */

export { Colors, type ThemeColor } from './colors';
export { Fonts, Spacing as ThemeSpacing, BottomTabInset, MaxContentWidth } from './theme';
export { CRAFT_CATEGORIES, EXPERIENCE_OPTIONS, getCraftLabel, getCraftIcon, type CraftOption } from './categories';
export { LANGUAGES, TRANSLATED_LANGUAGES, DEFAULT_LANGUAGE, getLanguage, type Language } from './languages';
export { INDIAN_STATES, getStateLabel, getDistricts, type StateOption } from './regions';
export { Spacing, BorderRadius, IconSize } from './spacing';
export { Typography } from './typography';
