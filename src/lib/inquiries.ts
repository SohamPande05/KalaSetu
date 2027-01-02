import { supabase } from './supabase';

export const MAX_INQUIRY_LENGTH = 1000;

export type DbInquiryStatus = 'new' | 'read' | 'replied';

export type InquiryRecord = {
  id: string;
  customer_id: string;
  artisan_id: string;
  product_id: string | null;
  product_title: string | null;
  customer_name: string | null;
  message: string;
  artisan_reply: string | null;
  replied_at: string | null;
  status: DbInquiryStatus;
  created_at: string;
};

type RawInquiryRow = {
  id: string;
  customer_id: string;
  artisan_id: string;
  product_id: string | null;
  message: string;
  artisan_reply: string | null;
  replied_at: string | null;
  status: DbInquiryStatus;
  created_at: string;
  products?: { title?: string | null } | { title?: string | null }[] | null;
  profiles?: { full_name?: string | null } | { full_name?: string | null }[] | null;
};

function firstOrSelf<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function hydrateInquiry(row: RawInquiryRow): InquiryRecord {
  const product = firstOrSelf(row.products);
  const customerProfile = firstOrSelf(row.profiles);
  return {
    id: row.id,
    customer_id: row.customer_id,
    artisan_id: row.artisan_id,
    product_id: row.product_id,
    product_title: product?.title ?? null,
    customer_name: customerProfile?.full_name ?? null,
    message: row.message,
    artisan_reply: row.artisan_reply ?? null,
    replied_at: row.replied_at ?? null,
    status: row.status,
    created_at: row.created_at,
  };
}

export function formatInquiryTime(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (!Number.isFinite(parsed)) return '';
  const diffMinutes = Math.floor((Date.now() - parsed) / 60_000);
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(parsed).toLocaleDateString('en-IN');
}

export async function sendBuyerInquiry(params: {
  productId: string;
  artisanId: string;
  message: string;
}): Promise<{ id: string }> {
  const trimmed = params.message.trim();
  if (!trimmed) {
    throw new Error('Write a short message before sending your inquiry.');
  }
  if (trimmed.length > MAX_INQUIRY_LENGTH) {
    throw new Error(`Keep your message under ${MAX_INQUIRY_LENGTH} characters.`);
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in to send an inquiry to the artisan.');
  }
  if (userData.user.id === params.artisanId) {
    throw new Error('You cannot send an inquiry to your own listing.');
  }

  const { data, error } = await supabase
    .from('inquiries')
    .insert({
      customer_id: userData.user.id,
      artisan_id: params.artisanId,
      product_id: params.productId,
      message: trimmed,
      status: 'new',
    })
    .select('id')
    .single();

  if (error || !data?.id) {
    throw new Error(`Could not send inquiry: ${error?.message || 'Unexpected error.'}`);
  }
  return { id: data.id };
}

const ARTISAN_INQUIRY_SELECT =
  'id, customer_id, artisan_id, product_id, message, artisan_reply, replied_at, status, created_at, products(title), profiles:customer_id(full_name)';

const BUYER_INQUIRY_SELECT =
  'id, customer_id, artisan_id, product_id, message, artisan_reply, replied_at, status, created_at, products(title)';

export async function listArtisanInquiries(): Promise<InquiryRecord[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in as an artisan to view your inbox.');
  }

  const { data, error } = await supabase
    .from('inquiries')
    .select(ARTISAN_INQUIRY_SELECT)
    .eq('artisan_id', userData.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load inquiries: ${error.message}`);
  }
  return ((data ?? []) as RawInquiryRow[]).map(hydrateInquiry);
}

export async function listMySentInquiries(): Promise<InquiryRecord[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in to view your inquiries.');
  }

  const { data, error } = await supabase
    .from('inquiries')
    .select(BUYER_INQUIRY_SELECT)
    .eq('customer_id', userData.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load your inquiries: ${error.message}`);
  }
  return ((data ?? []) as RawInquiryRow[]).map(hydrateInquiry);
}

export async function getInquiryById(inquiryId: string): Promise<InquiryRecord | null> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in to view this inquiry.');
  }

  const { data, error } = await supabase
    .from('inquiries')
    .select(ARTISAN_INQUIRY_SELECT)
    .eq('id', inquiryId)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load inquiry: ${error.message}`);
  }
  if (!data) return null;
  return hydrateInquiry(data as RawInquiryRow);
}

export async function markInquiryRead(inquiryId: string): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return;

  await supabase
    .from('inquiries')
    .update({ status: 'read' })
    .eq('id', inquiryId)
    .eq('artisan_id', userData.user.id)
    .eq('status', 'new');
}

export async function replyToInquiry(inquiryId: string, replyText: string): Promise<void> {
  const trimmed = replyText.trim();
  if (!trimmed) {
    throw new Error('Write a response before sending.');
  }
  if (trimmed.length > MAX_INQUIRY_LENGTH) {
    throw new Error(`Keep your reply under ${MAX_INQUIRY_LENGTH} characters.`);
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error('Sign in as an artisan to reply.');
  }

  // Only updates reply columns & status — never identity or buyer message fields.
  const { error } = await supabase
    .from('inquiries')
    .update({
      artisan_reply: trimmed,
      replied_at: new Date().toISOString(),
      status: 'replied',
    })
    .eq('id', inquiryId)
    .eq('artisan_id', userData.user.id);

  if (error) {
    throw new Error(`Could not send reply: ${error.message}`);
  }
}
