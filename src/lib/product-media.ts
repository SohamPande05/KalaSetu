export const MAX_PRODUCT_PHOTOS = 4;
export const MAX_PRODUCT_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_PRODUCT_AUDIO_BYTES = 10 * 1024 * 1024;
export const MAX_PRODUCT_AUDIO_SECONDS = 120;

export const PRODUCT_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const PRODUCT_AUDIO_MIME_TYPES = ['audio/mp4', 'audio/webm'] as const;
const productImageMimeTypeSet: ReadonlySet<string> = new Set(PRODUCT_IMAGE_MIME_TYPES);
const productAudioMimeTypeSet: ReadonlySet<string> = new Set(PRODUCT_AUDIO_MIME_TYPES);

export type ProductPhotoAsset = {
  uri: string;
  mimeType: (typeof PRODUCT_IMAGE_MIME_TYPES)[number];
  fileName: string;
  fileSize: number;
};

export type ProductRecordingAsset = {
  uri: string;
  mimeType: (typeof PRODUCT_AUDIO_MIME_TYPES)[number];
  durationSeconds: number;
  fileSize: number;
};

export function getProductImageMimeType(
  mimeType: string | null | undefined,
  fileName: string | null | undefined,
  uri: string
): ProductPhotoAsset['mimeType'] | null {
  const normalizedMimeType = mimeType?.toLowerCase();
  const supportedMimeType = PRODUCT_IMAGE_MIME_TYPES.find(
    (supportedType) => supportedType === normalizedMimeType
  );
  if (supportedMimeType) return supportedMimeType;
  if (normalizedMimeType) return null;

  const extensions = [fileName, uri]
    .filter((source): source is string => !!source)
    .map((source) => source.split(/[?#]/, 1)[0].split('.').pop()?.toLowerCase());
  for (const extension of extensions) {
    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'webp':
        return 'image/webp';
      default:
        break;
    }
  }
  return null;
}

function isLocalMediaUri(uri: unknown): uri is string {
  return typeof uri === 'string' && /^(file:\/\/|content:\/\/|blob:.+)/i.test(uri);
}

function isProductPhotoAsset(value: unknown): value is ProductPhotoAsset {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    isLocalMediaUri(candidate.uri) &&
    typeof candidate.mimeType === 'string' &&
    productImageMimeTypeSet.has(candidate.mimeType) &&
    typeof candidate.fileName === 'string' &&
    candidate.fileName.trim().length > 0 &&
    typeof candidate.fileSize === 'number' &&
    Number.isFinite(candidate.fileSize) &&
    candidate.fileSize > 0 &&
    candidate.fileSize <= MAX_PRODUCT_IMAGE_BYTES
  );
}

export function parseProductPhotos(
  value: string | string[] | undefined
): { photos: ProductPhotoAsset[]; error: string | null } {
  const serialized = Array.isArray(value) ? value[0] : value;
  if (!serialized) {
    return { photos: [], error: 'Choose at least one product photo before continuing.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return { photos: [], error: 'Product photos could not be loaded. Go back and choose them again.' };
  }

  if (
    !Array.isArray(parsed) ||
    parsed.length === 0 ||
    parsed.length > MAX_PRODUCT_PHOTOS ||
    !parsed.every(isProductPhotoAsset)
  ) {
    return { photos: [], error: 'Product photo details are invalid. Go back and choose them again.' };
  }

  return { photos: parsed, error: null };
}

export function parseProductRecording(
  value: string | string[] | undefined
): { recording: ProductRecordingAsset | null; error: string | null } {
  const serialized = Array.isArray(value) ? value[0] : value;
  if (!serialized) {
    return { recording: null, error: 'A voice recording is required before continuing.' };
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!isProductRecordingAsset(parsed)) {
      return { recording: null, error: 'Recording details are invalid. Please record it again.' };
    }
    return { recording: parsed, error: null };
  } catch {
    return { recording: null, error: 'Recording details could not be loaded. Please record it again.' };
  }
}

function isProductRecordingAsset(value: unknown): value is ProductRecordingAsset {
  if (!value || typeof value !== 'object') return false;
  const recording = value as Record<string, unknown>;
  return (
    isLocalMediaUri(recording.uri) &&
    typeof recording.mimeType === 'string' &&
    productAudioMimeTypeSet.has(recording.mimeType) &&
    typeof recording.durationSeconds === 'number' &&
    Number.isFinite(recording.durationSeconds) &&
    recording.durationSeconds > 0 &&
    recording.durationSeconds <= MAX_PRODUCT_AUDIO_SECONDS &&
    typeof recording.fileSize === 'number' &&
    Number.isFinite(recording.fileSize) &&
    recording.fileSize > 0 &&
    recording.fileSize <= MAX_PRODUCT_AUDIO_BYTES
  );
}
