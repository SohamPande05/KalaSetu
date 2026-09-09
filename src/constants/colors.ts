export const Colors = {
  // Main Theme
  background: '#FFF8F5',
  surface: '#FFFFFF',
  surfaceWhite: '#FFFFFF',
  surfaceCard: '#FFF8F3',
  white: '#FFFFFF',

  // Brand / Terracotta Primary
  primary: '#9F3C16',
  primaryDark: '#7F2500',
  primarySoft: '#FFEDE4',
  primaryLight: '#FFEDE4',

  // Sage / Forest Secondary
  secondary: '#3F665C',
  secondarySoft: '#BEE8DC',
  sage: '#3F665C',
  sageSoft: '#EDF5F2',
  sageLight: '#E8F5F1',
  sageBorder: '#C1EBDD',

  // Warm Amber / Ocher Tertiary
  tertiary: '#805200',
  tertiarySoft: '#FFDDB4',

  // Semantic
  error: '#BA1A1A',
  errorSoft: '#FFDAD6',
  success: '#2E6930',

  // Typography
  text: '#251911',
  textSecondary: '#57423B',
  textMuted: '#57423B',

  // Borders & Inputs
  border: '#DEC0B7',
  borderLight: '#F0E2DC',
  inputBg: '#FCF8F6',
  overlay: 'rgba(37,25,17,0.45)',

  // Elevation surfaces
  surfaceHigh: '#FCE3D6',
  surfaceLow: '#FFF1EA',
  surfaceLowest: '#FFFFFF',

  // Background elements (theme fallback)
  backgroundElement: '#F0F0F3',
  backgroundSelected: '#E0E1E6',
} as const;

export type ThemeColor = keyof typeof Colors;
