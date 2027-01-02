import { PRODUCT_IMAGES_BUCKET, type CategoryOption } from './products';
import { supabase } from './supabase';

const SIGNED_URL_TTL_SECONDS = 3600;

export type RegionOption = {
  id: string;
  state_name: string;
  district_name: string | null;
};

export type PublicProductImage = {
  id: string;
  image_url: string;
  signed_url: string | null;
  is_primary: boolean;
  display_order: number;
};

/**
 * Privacy-safe public representation of an active product.
 * Intentionally excludes artisan phone/email and private voice_story_path.
 */
export type PublicProduct = {
  id: string;
  artisan_id: string;
  category_id: string;
  category_name: string;
  title: string;
  description: string | null;
  price_min: number | null;
  price_max: number | null;
  materials: string[];
  created_at: string;
  images: PublicProductImage[];
  artisan_experience_years: number | null;
  artisan_is_verified: boolean;
  artisan_gi_tag: boolean;
  region_state: string | null;
  region_district: string | null;
};

export type CatalogSearchResult = {
  product: PublicProduct;
  score: number;
  matchReasons: string[];
};

export type CatalogFilters = {
  categories: CategoryOption[];
  regions: RegionOption[];
  states: string[];
};

type RawPublicProductRow = {
  id: string;
  artisan_id: string;
  category_id: string;
  title: string;
  description: string | null;
  price_min: number | null;
  price_max: number | null;
  materials: string[] | null;
  created_at: string;
  categories?: { id?: string; name_en?: string } | { id?: string; name_en?: string }[] | null;
  product_images?: {
    id: string;
    image_url: string;
    is_primary: boolean;
    display_order: number;
  }[];
  artisans?:
    | {
        experience_years?: number | null;
        is_verified?: boolean | null;
        gi_tag_status?: boolean | null;
        regions?:
          | { state_name?: string | null; district_name?: string | null }
          | { state_name?: string | null; district_name?: string | null }[]
          | null;
      }
    | {
        experience_years?: number | null;
        is_verified?: boolean | null;
        gi_tag_status?: boolean | null;
        regions?:
          | { state_name?: string | null; district_name?: string | null }
          | { state_name?: string | null; district_name?: string | null }[]
          | null;
      }[]
    | null;
};

function firstOrSelf<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function isRemoteHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

/**
 * Unicode-aware tokenizer supporting English and Indic scripts (Devanagari, etc.).
 */
export function tokenizeSearchQuery(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/[\s,.;:/\\|()[\]{}]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

/**
 * Pure, advisory relevance scorer with explicit explanations.
 * Never invents hidden scores or exposes private fields.
 */
export function scoreAndFilterCatalog(
  products: readonly PublicProduct[],
  options: { query?: string; categoryId?: string; stateName?: string }
): CatalogSearchResult[] {
  const tokens = tokenizeSearchQuery(options.query ?? '');
  const categoryId = options.categoryId?.trim() ?? '';
  const stateName = options.stateName?.trim().toLowerCase() ?? '';

  const results: CatalogSearchResult[] = [];

  for (const product of products) {
    if (categoryId && product.category_id !== categoryId) continue;
    if (stateName && (product.region_state ?? '').trim().toLowerCase() !== stateName) continue;

    if (!tokens.length) {
      results.push({ product, score: 0, matchReasons: [] });
      continue;
    }

    const title = product.title.toLowerCase();
    const description = (product.description ?? '').toLowerCase();
    const category = product.category_name.toLowerCase();
    const materialsText = product.materials.join(' ').toLowerCase();
    const regionText = `${product.region_state ?? ''} ${product.region_district ?? ''}`.toLowerCase();

    let score = 0;
    const reasons = new Set<string>();

    for (const token of tokens) {
      if (title.includes(token)) {
        score += 5;
        reasons.add(`Title matches "${token}"`);
      }
      if (materialsText.includes(token)) {
        score += 4;
        reasons.add(`Material matches "${token}"`);
      }
      if (category.includes(token)) {
        score += 3;
        reasons.add(`Category: ${product.category_name}`);
      }
      if (regionText.includes(token)) {
        score += 2;
        const label = [product.region_district, product.region_state].filter(Boolean).join(', ');
        if (label) reasons.add(`Region: ${label}`);
      }
      if (description.includes(token)) {
        score += 1;
        reasons.add(`Description matches "${token}"`);
      }
    }

    if (score > 0) {
      results.push({
        product,
        score,
        matchReasons: Array.from(reasons).slice(0, 3),
      });
    }
  }

  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.product.created_at.localeCompare(a.product.created_at);
  });
}

async function resolvePublicImageUrl(path: string): Promise<string | null> {
  if (isRemoteHttpUrl(path)) return path;
  const { data, error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

async function hydratePublicProduct(row: RawPublicProductRow): Promise<PublicProduct> {
  const category = firstOrSelf(row.categories);
  const artisan = firstOrSelf(row.artisans);
  const region = firstOrSelf(artisan?.regions);

  const sortedImages = [...(row.product_images ?? [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.display_order - b.display_order;
  });

  const images: PublicProductImage[] = await Promise.all(
    sortedImages.map(async (img) => ({
      ...img,
      signed_url: await resolvePublicImageUrl(img.image_url),
    }))
  );

  return {
    id: row.id,
    artisan_id: row.artisan_id,
    category_id: row.category_id,
    category_name: category?.name_en || 'Craft',
    title: row.title,
    description: row.description,
    price_min: row.price_min === null ? null : Number(row.price_min),
    price_max: row.price_max === null ? null : Number(row.price_max),
    materials: Array.isArray(row.materials) ? row.materials : [],
    created_at: row.created_at,
    images,
    artisan_experience_years:
      typeof artisan?.experience_years === 'number' ? artisan.experience_years : null,
    artisan_is_verified: Boolean(artisan?.is_verified),
    artisan_gi_tag: Boolean(artisan?.gi_tag_status),
    region_state: region?.state_name ?? null,
    region_district: region?.district_name ?? null,
  };
}

export async function listCatalogFilters(): Promise<CatalogFilters> {
  const [categoriesRes, regionsRes] = await Promise.all([
    supabase.from('categories').select('id, name_en').order('name_en'),
    supabase
      .from('regions')
      .select('id, state_name, district_name')
      .order('state_name')
      .order('district_name'),
  ]);

  if (categoriesRes.error) {
    throw new Error(`Could not load categories: ${categoriesRes.error.message}`);
  }
  if (regionsRes.error) {
    throw new Error(`Could not load regions: ${regionsRes.error.message}`);
  }

  const regions = (regionsRes.data ?? []) as RegionOption[];
  const states = Array.from(new Set(regions.map((r) => r.state_name).filter(Boolean))).sort();

  return {
    categories: (categoriesRes.data ?? []) as CategoryOption[],
    regions,
    states,
  };
}

const PUBLIC_PRODUCT_SELECT =
  'id, artisan_id, category_id, title, description, price_min, price_max, materials, created_at, categories(id, name_en), product_images(id, image_url, is_primary, display_order), artisans(experience_years, is_verified, gi_tag_status, regions(state_name, district_name))';

export async function listActiveProducts(): Promise<PublicProduct[]> {
  const { data, error } = await supabase
    .from('products')
    .select(PUBLIC_PRODUCT_SELECT)
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load craft catalog: ${error.message}`);
  }

  return Promise.all(((data ?? []) as RawPublicProductRow[]).map(hydratePublicProduct));
}

export async function getActiveProductById(productId: string): Promise<PublicProduct | null> {
  const { data, error } = await supabase
    .from('products')
    .select(PUBLIC_PRODUCT_SELECT)
    .eq('id', productId)
    .eq('status', 'active')
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load product: ${error.message}`);
  }
  if (!data) return null;
  return hydratePublicProduct(data as RawPublicProductRow);
}
