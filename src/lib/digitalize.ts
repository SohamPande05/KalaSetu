import { Platform } from 'react-native';
import type { ProductPhotoAsset, ProductRecordingAsset } from './product-media';
import { supabase } from './supabase';

export type VoiceLanguageOption = {
  code: string;
  native: string;
  english: string;
};

export const SUPPORTED_VOICE_LANGUAGES: readonly VoiceLanguageOption[] = [
  { code: 'mr-IN', native: 'मराठी', english: 'Marathi' },
  { code: 'hi-IN', native: 'हिन्दी', english: 'Hindi' },
  { code: 'en-IN', native: 'English', english: 'English (India)' },
  { code: 'gu-IN', native: 'ગુજરાતી', english: 'Gujarati' },
  { code: 'bn-IN', native: 'বাংলা', english: 'Bengali' },
  { code: 'ta-IN', native: 'தமிழ்', english: 'Tamil' },
  { code: 'te-IN', native: 'తెలుగు', english: 'Telugu' },
  { code: 'kn-IN', native: 'ಕನ್ನಡ', english: 'Kannada' },
  { code: 'ml-IN', native: 'മലയാളം', english: 'Malayalam' },
  { code: 'pa-IN', native: 'ਪੰਜਾਬੀ', english: 'Punjabi' },
  { code: 'od-IN', native: 'ଓଡ଼ିଆ', english: 'Odia' },
  { code: 'as-IN', native: 'অসমীয়া', english: 'Assamese' },
  { code: 'ur-IN', native: 'اردو', english: 'Urdu' },
  { code: 'unknown', native: 'Auto', english: 'Auto-detect' },
] as const;

const SUPPORTED_VOICE_LANGUAGE_CODES: ReadonlySet<string> = new Set(
  SUPPORTED_VOICE_LANGUAGES.map((lang) => lang.code)
);

export type ProductDraft = {
  title: string;
  title_native: string;
  category: string;
  materials: string[];
  description: string;
  craft_story: string;
  technique: string;
  dimensions: string;
  care_instructions: string;
  transcript: string;
  detected_language: string | null;
};

const REQUEST_TIMEOUT_MS = 90_000;

export function normalizeVoiceLanguageCode(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw && SUPPORTED_VOICE_LANGUAGE_CODES.has(raw)) {
    return raw;
  }
  return 'mr-IN';
}

export function getVoiceLanguageLabel(code: string): string {
  const found = SUPPORTED_VOICE_LANGUAGES.find((lang) => lang.code === code);
  return found ? `${found.native} (${found.english})` : 'मराठी (Marathi)';
}

export function getApiBaseUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `http://${host}:8000`;
    }
  }
  const raw = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!raw) {
    throw new Error(
      'Missing EXPO_PUBLIC_API_URL in your root .env file. Set it to your FastAPI server URL (for example http://127.0.0.1:8000).'
    );
  }
  return raw.replace(/\/+$/, '');
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isProductDraft(value: unknown): value is ProductDraft {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.title === 'string' &&
    typeof candidate.title_native === 'string' &&
    typeof candidate.category === 'string' &&
    isStringArray(candidate.materials) &&
    typeof candidate.description === 'string' &&
    typeof candidate.craft_story === 'string' &&
    typeof candidate.technique === 'string' &&
    typeof candidate.dimensions === 'string' &&
    typeof candidate.care_instructions === 'string' &&
    typeof candidate.transcript === 'string' &&
    (candidate.detected_language === null ||
      candidate.detected_language === undefined ||
      typeof candidate.detected_language === 'string')
  );
}

export function parseProductDraft(
  value: string | string[] | undefined
): { draft: ProductDraft | null; error: string | null } {
  const serialized = Array.isArray(value) ? value[0] : value;
  if (!serialized) {
    return {
      draft: null,
      error: 'No AI draft was received. Go back and generate your product draft first.',
    };
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!isProductDraft(parsed)) {
      return {
        draft: null,
        error: 'The AI draft format was invalid. Go back and try generating it again.',
      };
    }
    return {
      draft: {
        ...parsed,
        detected_language: parsed.detected_language ?? null,
      },
      error: null,
    };
  } catch {
    return {
      draft: null,
      error: 'The AI draft could not be loaded. Go back and try generating it again.',
    };
  }
}

async function appendFileToFormData(
  formData: FormData,
  fieldName: string,
  uri: string,
  fileName: string,
  mimeType: string
): Promise<void> {
  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    if (!response.ok) {
      throw new Error(`Could not read the selected ${fieldName} file.`);
    }
    const rawBlob = await response.blob();
    const typedBlob =
      rawBlob.type.split(';', 1)[0].trim().toLowerCase() === mimeType
        ? rawBlob
        : new Blob([rawBlob], { type: mimeType });
    formData.append(fieldName, typedBlob, fileName);
    return;
  }

  formData.append(fieldName, {
    name: fileName,
    type: mimeType,
    bytes: async () => {
      const response = await fetch(uri);
      if (!response.ok) {
        throw new Error(`Could not read the selected ${fieldName} file.`);
      }
      const buffer = await response.arrayBuffer();
      return new Uint8Array(buffer);
    },
  } as unknown as Blob);
}

async function readErrorDetail(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body?.detail === 'string' && body.detail.trim()) {
      return body.detail.trim();
    }
  } catch {
    // Fall back to status-based messages below.
  }

  switch (response.status) {
    case 401:
      return 'Your session expired. Sign in again to generate a product draft.';
    case 413:
      return 'Your photo or voice recording exceeds the 10 MB limit.';
    case 415:
      return 'Unsupported photo or audio format. Use JPEG/PNG/WebP and MP4/WebM.';
    case 422:
      return 'The uploaded photo, audio, or language could not be validated.';
    case 502:
      return 'The AI service failed to process your craft media. Please try again.';
    case 503:
      return 'The backend AI or authentication service is not configured yet.';
    default:
      return `Could not generate your product draft (HTTP ${response.status}).`;
  }
}

export async function digitalizeProduct(params: {
  photo: ProductPhotoAsset;
  recording: ProductRecordingAsset;
  languageCode: string;
  signal?: AbortSignal;
}): Promise<ProductDraft> {
  const apiUrl = getApiBaseUrl();
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw new Error('Could not verify your login session. Please sign in again.');
  }
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) {
    throw new Error('Please sign in as an artisan before generating a product draft.');
  }

  const audioExtension = params.recording.mimeType === 'audio/webm' ? 'webm' : 'm4a';
  const formData = new FormData();
  await appendFileToFormData(
    formData,
    'image',
    params.photo.uri,
    params.photo.fileName,
    params.photo.mimeType
  );
  await appendFileToFormData(
    formData,
    'audio',
    params.recording.uri,
    `voice-story.${audioExtension}`,
    params.recording.mimeType
  );
  formData.append('language_code', normalizeVoiceLanguageCode(params.languageCode));

  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (params.signal) {
    if (params.signal.aborted) {
      clearTimeout(timeout);
      throw new Error('Draft generation was cancelled.');
    }
    params.signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(`${apiUrl}/api/v1/products/digitalize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(await readErrorDetail(response));
    }

    const payload: unknown = await response.json();
    if (!isProductDraft(payload)) {
      throw new Error('The AI service returned an unexpected draft format. Please try again.');
    }
    return {
      ...payload,
      detected_language: payload.detected_language ?? null,
    };
  } catch (error) {
    if (timedOut) {
      throw new Error('AI draft generation timed out. Check your connection and try again.');
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Could not reach the KalaSetu AI server. Check that the backend is running.');
  } finally {
    clearTimeout(timeout);
    if (params.signal) {
      params.signal.removeEventListener('abort', onExternalAbort);
    }
  }
}
