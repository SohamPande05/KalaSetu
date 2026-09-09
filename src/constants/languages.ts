/**
 * KalaSetu — Supported Languages Constant
 * Extracted from index.tsx (landing page language selector)
 * All 22 scheduled languages of India + English
 */

export interface Language {
  /** Native script name (e.g., "मराठी") */
  native: string;
  /** English name (e.g., "Marathi") */
  english: string;
  /** ISO 639-1 code */
  code: string;
}

export const LANGUAGES: Language[] = [
  { native: 'English', english: 'English', code: 'en' },
  { native: 'हिन्दी', english: 'Hindi', code: 'hi' },
  { native: 'मराठी', english: 'Marathi', code: 'mr' },
  { native: 'অসমীয়া', english: 'Assamese', code: 'as' },
  { native: 'বাংলা', english: 'Bengali', code: 'bn' },
  { native: 'बड़ो', english: 'Bodo', code: 'brx' },
  { native: 'डोगरी', english: 'Dogri', code: 'doi' },
  { native: 'ગુજરાતી', english: 'Gujarati', code: 'gu' },
  { native: 'ಕನ್ನಡ', english: 'Kannada', code: 'kn' },
  { native: 'कॉशुर / کٲشُر', english: 'Kashmiri', code: 'ks' },
  { native: 'कोंकणी', english: 'Konkani', code: 'kok' },
  { native: 'मैथिली', english: 'Maithili', code: 'mai' },
  { native: 'മലയാളം', english: 'Malayalam', code: 'ml' },
  { native: 'মৈতৈলোন্', english: 'Manipuri', code: 'mni' },
  { native: 'नेपाली', english: 'Nepali', code: 'ne' },
  { native: 'ଓଡ଼ିଆ', english: 'Odia', code: 'or' },
  { native: 'ਪੰਜਾਬੀ', english: 'Punjabi', code: 'pa' },
  { native: 'संस्कृतम्', english: 'Sanskrit', code: 'sa' },
  { native: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali', code: 'sat' },
  { native: 'سنڌي', english: 'Sindhi', code: 'sd' },
  { native: 'தமிழ்', english: 'Tamil', code: 'ta' },
  { native: 'తెలుగు', english: 'Telugu', code: 'te' },
];

/** Languages with i18n translation files available (MVP) */
export const TRANSLATED_LANGUAGES = ['en', 'hi', 'mr'] as const;

export const DEFAULT_LANGUAGE: Language = LANGUAGES[0]; // English

/** Find language by ISO code */
export function getLanguage(code: string): Language | undefined {
  return LANGUAGES.find(l => l.code === code);
}
