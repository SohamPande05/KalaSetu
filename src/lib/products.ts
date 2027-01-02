import { Platform } from 'react-native';
import { File } from 'expo-file-system';
import type { ProductDraft } from './digitalize';
import type { ProductPhotoAsset, ProductRecordingAsset } from './product-media';
import { supabase } from './supabase';

export const PRODUCT_IMAGES_BUCKET = 'product-images';
export const PRODUCT_AUDIO_BUCKET = 'product-audio';
const SIGNED_URL_TTL_SECONDS = 3600;

export type DbProductStatus = 'draft' | 'active' | 'sold_out';

export type CategoryOption = {
  id: string;
  name_en: string;
};

export type SavedProductImage = {
  id: string;
  product_id: string;
  image_url: string;
  signed_url: string | null;
  is_primary: boolean;
  display_order: number;
};

export type SavedProduct = {
  id: string;
  artisan_id: string;
  category_id: string;
  category_name: string;
  title: string;
  description: string | null;
  price_min: number | null;
  price_max: number | null;
  materials: string[];
  voice_story_path: string | null;
  voice_story_url: string | null;
  status: DbProductStatus;
  created_at: string;
  images: SavedProductImage[];
};

function sanitizeFileName(name: string, fallback: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

function isRemoteHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

export async function listCategories(): Promise<CategoryOption[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name_en')
    .order('name_en');

  if (error) {
    throw new Error(`Could not load craft categories: ${error.message}`);
  }
  return (data ?? []) as CategoryOption[];
}

export function matchCategoryId(
  suggestedCategory: string,
  categories: readonly CategoryOption[]
): string {
  const query = suggestedCategory.trim().toLowerCase();
  if (!query || !categories.length) return '';

  const exact = categories.find((cat) => cat.name_en.trim().toLowerCase() === query);
  if (exact) return exact.id;

  const partial = categories.find((cat) => {
    const label = cat.name_en.trim().toLowerCase();
    return query.includes(label) || label.includes(query);
  });
  return partial?.id ?? '';
}

export function composeProductDescription(draft: Pick<
  ProductDraft,
  'description' | 'craft_story' | 'technique' | 'dimensions' | 'care_instructions'
>): string {
  const sections: string[] = [];
  const mainDescription = draft.description.trim();
  const craftStory = draft.craft_story.trim();
  const technique = draft.technique.trim();
  const dimensions = draft.dimensions.trim();
  const care = draft.care_instructions.trim();

  if (mainDescription) sections.push(mainDescription);
  if (craftStory) sections.push(`Craft Story:\n${craftStory}`);
  if (technique) sections.push(`Technique: ${technique}`);
  if (dimensions) sections.push(`Dimensions: ${dimensions}`);
  if (care) sections.push(`Care: ${care}`);

  return sections.join('\n\n');
}

export function formatProductPrice(
  priceMin: number | null,
  priceMax: number | null
): string {
  if (priceMin === null && priceMax === null) return 'Price not set';
  if (priceMin !== null && priceMax !== null && priceMin !== priceMax) {
    return `₹${priceMin.toLocaleString('en-IN')} – ₹${priceMax.toLocaleString('en-IN')}`;
  }
  const value = priceMin ?? priceMax ?? 0;
  return `₹${value.toLocaleString('en-IN')}`;
}

async function readLocalBytes(uri: string, fallbackMimeType: string): Promise<ArrayBuffer> {
  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    if (!response.ok) {
      throw new Error('Could not read the local media file for upload.');
    }
    return response.arrayBuffer();
  }

  try {
    return await new File(uri).arrayBuffer();
  } catch {
    const response = await fetch(uri);
    if (!response.ok) {
      throw new Error(`Could not read local media (${fallbackMimeType}).`);
    }
    return response.arrayBuffer();
  }
}

async function uploadObject(params: {
  bucket: string;
  objectPath: string;
  uri: string;
  mimeType: string;
}): Promise<void> {
  const bytes = await readLocalBytes(params.uri, params.mimeType);
  const { error } = await supabase.storage
    .from(params.bucket)
    .upload(params.objectPath, bytes, {
      contentType: params.mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload to ${params.bucket} failed: ${error.message}`);
  }
}

async function createSignedMediaUrl(bucket: string, path: string): Promise<string | null> {
  if (isRemoteHttpUrl(path)) return path;
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function saveProductDraft(params: {
  photos: readonly ProductPhotoAsset[];
  recording: ProductRecordingAsset;
  draft: ProductDraft;
  categoryId: string;
  priceMin: number | null;
  priceMax: number | null;
}): Promise<{ id: string }> {
  const title = params.draft.title.trim();
  if (!title) {
    throw new Error('Enter a product title before saving your draft.');
  }
  if (!params.categoryId) {
    throw new Error('Choose a craft category before saving your draft.');
  }
  if (!params.photos.length) {
    throw new Error('At least one product photo is required.');
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in as an artisan before saving a product draft.');
  }
  const userId = userData.user.id;

  const { data: artisanRow, error: artisanError } = await supabase
    .from('artisans')
    .select('id')
    .eq('id', userId)
    .maybeSingle();

  if (artisanError) {
    throw new Error(`Could not verify your artisan profile: ${artisanError.message}`);
  }
  if (!artisanRow) {
    throw new Error('Complete your artisan profile onboarding before saving products.');
  }

  const description = composeProductDescription(params.draft);
  const { data: insertedProduct, error: insertError } = await supabase
    .from('products')
    .insert({
      artisan_id: userId,
      category_id: params.categoryId,
      title,
      description: description || null,
      price_min: params.priceMin,
      price_max: params.priceMax,
      materials: params.draft.materials,
      status: 'draft',
    })
    .select('id')
    .single();

  if (insertError || !insertedProduct?.id) {
    throw new Error(
      `Could not save product draft: ${insertError?.message || 'Unexpected database response.'}`
    );
  }

  const productId: string = insertedProduct.id;
  const uploadedImagePaths: string[] = [];
  let uploadedAudioPath: string | null = null;

  try {
    const imageRows: {
      product_id: string;
      image_url: string;
      is_primary: boolean;
      display_order: number;
    }[] = [];

    for (const [index, photo] of params.photos.entries()) {
      const extension = photo.mimeType.split('/')[1] || 'jpg';
      const safeName = sanitizeFileName(photo.fileName, `photo-${index}.${extension}`);
      const objectPath = `${userId}/${productId}/${index}-${safeName}`;
      await uploadObject({
        bucket: PRODUCT_IMAGES_BUCKET,
        objectPath,
        uri: photo.uri,
        mimeType: photo.mimeType,
      });
      uploadedImagePaths.push(objectPath);
      imageRows.push({
        product_id: productId,
        image_url: objectPath,
        is_primary: index === 0,
        display_order: index,
      });
    }

    const { error: imagesInsertError } = await supabase
      .from('product_images')
      .insert(imageRows);
    if (imagesInsertError) {
      throw new Error(`Could not link product images: ${imagesInsertError.message}`);
    }

    const audioExt = params.recording.mimeType === 'audio/webm' ? 'webm' : 'm4a';
    const audioPath = `${userId}/${productId}/voice-story.${audioExt}`;
    await uploadObject({
      bucket: PRODUCT_AUDIO_BUCKET,
      objectPath: audioPath,
      uri: params.recording.uri,
      mimeType: params.recording.mimeType,
    });
    uploadedAudioPath = audioPath;

    const { error: audioUpdateError } = await supabase
      .from('products')
      .update({ voice_story_path: audioPath })
      .eq('id', productId)
      .eq('artisan_id', userId);
    if (audioUpdateError) {
      throw new Error(`Could not attach voice story to draft: ${audioUpdateError.message}`);
    }

    return { id: productId };
  } catch (error) {
    // Best-effort rollback so failed uploads don't leave broken draft rows or orphaned files.
    if (uploadedImagePaths.length) {
      await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(uploadedImagePaths);
    }
    if (uploadedAudioPath) {
      await supabase.storage.from(PRODUCT_AUDIO_BUCKET).remove([uploadedAudioPath]);
    }
    await supabase.from('product_images').delete().eq('product_id', productId);
    await supabase.from('products').delete().eq('id', productId).eq('artisan_id', userId);
    throw error;
  }
}

type RawProductRow = {
  id: string;
  artisan_id: string;
  category_id: string;
  title: string;
  description: string | null;
  price_min: number | null;
  price_max: number | null;
  materials: string[] | null;
  voice_story_path: string | null;
  status: DbProductStatus;
  created_at: string;
  categories?: { name_en?: string } | { name_en?: string }[] | null;
  product_images?: {
    id: string;
    product_id: string;
    image_url: string;
    is_primary: boolean;
    display_order: number;
  }[];
};

function extractCategoryName(row: RawProductRow): string {
  if (!row.categories) return 'Uncategorized';
  if (Array.isArray(row.categories)) return row.categories[0]?.name_en || 'Uncategorized';
  return row.categories.name_en || 'Uncategorized';
}

async function hydrateProductRow(row: RawProductRow, includeAudioUrl: boolean): Promise<SavedProduct> {
  const sortedImages = [...(row.product_images ?? [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.display_order - b.display_order;
  });

  const hydratedImages: SavedProductImage[] = await Promise.all(
    sortedImages.map(async (img) => ({
      ...img,
      signed_url: await createSignedMediaUrl(PRODUCT_IMAGES_BUCKET, img.image_url),
    }))
  );

  const voiceStoryUrl =
    includeAudioUrl && row.voice_story_path
      ? await createSignedMediaUrl(PRODUCT_AUDIO_BUCKET, row.voice_story_path)
      : null;

  return {
    id: row.id,
    artisan_id: row.artisan_id,
    category_id: row.category_id,
    category_name: extractCategoryName(row),
    title: row.title,
    description: row.description,
    price_min: row.price_min === null ? null : Number(row.price_min),
    price_max: row.price_max === null ? null : Number(row.price_max),
    materials: Array.isArray(row.materials) ? row.materials : [],
    voice_story_path: row.voice_story_path,
    voice_story_url: voiceStoryUrl,
    status: row.status,
    created_at: row.created_at,
    images: hydratedImages,
  };
}

export async function listMyProducts(): Promise<SavedProduct[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in as an artisan to view your products.');
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      'id, artisan_id, category_id, title, description, price_min, price_max, materials, voice_story_path, status, created_at, categories(name_en), product_images(id, product_id, image_url, is_primary, display_order)'
    )
    .eq('artisan_id', userData.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load your products: ${error.message}`);
  }

  return Promise.all(((data ?? []) as RawProductRow[]).map((row) => hydrateProductRow(row, false)));
}

export async function getMyProductById(productId: string): Promise<SavedProduct | null> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in as an artisan to view this product.');
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      'id, artisan_id, category_id, title, description, price_min, price_max, materials, voice_story_path, status, created_at, categories(name_en), product_images(id, product_id, image_url, is_primary, display_order)'
    )
    .eq('id', productId)
    .eq('artisan_id', userData.user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load product: ${error.message}`);
  }
  if (!data) return null;
  return hydrateProductRow(data as RawProductRow, true);
}

export async function updateProductStatus(
  productId: string,
  status: DbProductStatus
): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in as an artisan to update product status.');
  }

  const { error } = await supabase
    .from('products')
    .update({ status })
    .eq('id', productId)
    .eq('artisan_id', userData.user.id);

  if (error) {
    throw new Error(`Could not update product status: ${error.message}`);
  }
}

export async function deleteProduct(product: SavedProduct): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in as an artisan to delete this product.');
  }

  const imagePaths = product.images
    .map((img) => img.image_url)
    .filter((path) => path && !isRemoteHttpUrl(path));

  const { error: imgDeleteError } = await supabase
    .from('product_images')
    .delete()
    .eq('product_id', product.id);
  if (imgDeleteError) {
    throw new Error(`Could not remove product images: ${imgDeleteError.message}`);
  }

  const { error: productDeleteError } = await supabase
    .from('products')
    .delete()
    .eq('id', product.id)
    .eq('artisan_id', userData.user.id);
  if (productDeleteError) {
    throw new Error(`Could not delete product: ${productDeleteError.message}`);
  }

  // Best-effort cleanup of private Storage files after DB rows are deleted.
  if (imagePaths.length) {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(imagePaths);
  }
  if (product.voice_story_path && !isRemoteHttpUrl(product.voice_story_path)) {
    await supabase.storage.from(PRODUCT_AUDIO_BUCKET).remove([product.voice_story_path]);
  }
}
