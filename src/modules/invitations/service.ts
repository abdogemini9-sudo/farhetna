import { z } from 'zod';
import {
  getSupabaseClient,
  type Database,
  type EventCategoryKey,
  type InvitationStatus,
  type Json,
} from '@/lib/supabase';

export type TemplateRow = Database['public']['Tables']['templates']['Row'];
export type InvitationRow = Database['public']['Tables']['invitations']['Row'];

export interface TemplateTheme {
  bg?: string;
  surface?: string;
  fg?: string;
  accent?: string;
  gold?: string;
  headingFont?: string;
  layoutStyle?:
    'royal-lanterns' | 'arched-velvet' | 'solid-cards' | 'arched-minimal' | 'ornate-frame';
}

export type CelebrationSound = 'none' | 'zaghroota' | 'mabrouk' | 'wedding_chime';

export interface InvitationContent {
  lang?: 'ar' | 'en';
  namesLang?: 'ar' | 'en';
  groomName?: string;
  brideName?: string;
  groomNameEn?: string;
  brideNameEn?: string;
  groomParents?: string;
  brideParents?: string;
  subtitle?: string;
  message?: string;
  dressCode?: string;
  colorThemeId?: string;
  closingText?: string;
  photoUrl?: string;
  audioUrl?: string;
  soundEffect?: CelebrationSound;
  stickerPhrase?: string;
  envelopeEnabled?: boolean;
}

export interface PublicInvitationPayload {
  slug: string;
  status: InvitationStatus;
  content: InvitationContent;
  published_at: string | null;
  event: {
    category: EventCategoryKey;
    title: string;
    starts_at: string | null;
    venue_name: string | null;
    venue_address: string | null;
    map_url: string | null;
  };
  template: {
    key: string;
    name_ar: string;
    theme: TemplateTheme;
  };
  guest?: {
    full_name: string;
    greeting: string | null;
    guest_group: string;
    rsvp_status: 'pending' | 'attending' | 'declined';
  } | null;
}

export function sanitizeSlugInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]+/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 64);
}

export function sanitizeSlug(raw: string): string {
  return sanitizeSlugInput(raw.trim()).replace(/^-+|-+$/g, '');
}

export const createInvitationSchema = z.object({
  eventId: z.string().uuid('يرجى اختيار مناسبة صالحة'),
  slug: z
    .string()
    .transform(sanitizeSlug)
    .refine(
      (v) => /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/.test(v),
      'الرابط يجب أن يحتوي على 3 أحرف إنجليزية أو أرقام على الأقل (مثال: ahmed-hasnaa)',
    ),
  templateKey: z.string().trim().min(1, 'يرجى اختيار قالب للدعوة'),
  lang: z.enum(['ar', 'en']).default('ar'),
  namesLang: z.enum(['ar', 'en']).default('ar'),
  groomName: z.string().trim().max(60).optional().or(z.literal('')),
  brideName: z.string().trim().max(60).optional().or(z.literal('')),
  groomParents: z.string().trim().max(120).optional().or(z.literal('')),
  brideParents: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().max(600).optional().or(z.literal('')),
  dressCode: z.string().trim().max(120).optional().or(z.literal('')),
  colorThemeId: z.string().trim().max(40).optional().or(z.literal('')),
  closingText: z.string().trim().max(240).optional().or(z.literal('')),
  photoUrl: z.string().trim().optional().or(z.literal('')),
  audioUrl: z.string().trim().optional().or(z.literal('')),
  soundEffect: z.enum(['none', 'zaghroota', 'mabrouk', 'wedding_chime']).default('zaghroota'),
  stickerPhrase: z.string().trim().max(40).optional().or(z.literal('')),
  publishImmediately: z.boolean().default(true),
  envelopeEnabled: z.boolean().default(true),
});

export type CreateInvitationInput = z.input<typeof createInvitationSchema>;

export async function listActiveTemplates(): Promise<{
  data: TemplateRow[];
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function listMyInvitations(): Promise<{
  data: InvitationRow[];
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function createInvitation(
  ownerId: string,
  input: CreateInvitationInput,
): Promise<{ data: InvitationRow | null; error: string | null }> {
  const parsed = createInvitationSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'بيانات الدعوة غير صالحة' };
  }

  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const content: Record<string, Json> = {
    lang: parsed.data.lang,
    namesLang: parsed.data.namesLang,
    groomName: parsed.data.groomName || '',
    brideName: parsed.data.brideName || '',
    groomParents: parsed.data.groomParents || '',
    brideParents: parsed.data.brideParents || '',
    message: parsed.data.message || '',
    dressCode:
      parsed.data.dressCode ||
      (parsed.data.lang === 'en' ? 'Formal Wedding Attire' : 'برجاء الالتزام بأناقة الحضور'),
    colorThemeId: parsed.data.colorThemeId || 'royal-burgundy',
    photoUrl: parsed.data.photoUrl || '',
    audioUrl: parsed.data.audioUrl || '',
    soundEffect: parsed.data.soundEffect,
    stickerPhrase: parsed.data.stickerPhrase || 'ألف مبروك يا عروسة ♥',
    closingText:
      parsed.data.closingText ||
      (parsed.data.lang === 'en'
        ? 'Your presence is the secret of our joy ♥'
        : 'وجودكم .. سر سعادتنا ♥'),
    envelopeEnabled: parsed.data.envelopeEnabled,
  };

  const publishNow = parsed.data.publishImmediately;

  const { data, error } = await supabase
    .from('invitations')
    .insert({
      event_id: parsed.data.eventId,
      owner_id: ownerId,
      slug: parsed.data.slug,
      template_key: parsed.data.templateKey,
      status: publishNow ? 'published' : 'draft',
      published_at: publishNow ? new Date().toISOString() : null,
      content,
    })
    .select('*')
    .single();

  if (error) {
    return {
      data: null,
      error: error.code === '23505' ? 'هذا الرابط مستخدم بالفعل، اختر رابطاً آخر.' : error.message,
    };
  }

  return { data, error: null };
}

export async function uploadCouplePhoto(
  ownerId: string,
  file: File,
): Promise<{ url: string | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { url: null, error: 'Supabase غير مُعدّ بعد.' };

  if (file.size > 5 * 1024 * 1024) {
    return { url: null, error: 'حجم الصورة يجب ألا يتجاوز 5 ميجابايت.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
  const path = `${ownerId}/couple-${crypto.randomUUID()}.${safeExt}`;

  const { error } = await supabase.storage
    .from('farhetna-media')
    .upload(path, file, { contentType: file.type || 'image/jpeg' });

  if (error) return { url: null, error: error.message };

  const { data } = supabase.storage.from('farhetna-media').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

export async function uploadInvitationAudio(
  ownerId: string,
  file: File,
): Promise<{ url: string | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { url: null, error: 'Supabase غير مُعدّ بعد.' };

  if (file.size > 10 * 1024 * 1024) {
    return { url: null, error: 'حجم الملف الصوتي يجب ألا يتجاوز 10 ميجابايت.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp3';
  const safeExt = ['mp3', 'wav', 'm4a', 'ogg', 'webm', 'aac'].includes(ext) ? ext : 'mp3';
  const path = `${ownerId}/audio-${crypto.randomUUID()}.${safeExt}`;

  const { error } = await supabase.storage
    .from('farhetna-media')
    .upload(path, file, { contentType: file.type || 'audio/mpeg' });

  if (error) return { url: null, error: error.message };

  const { data } = supabase.storage.from('farhetna-media').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

export async function updateInvitationTemplate(
  id: string,
  templateKey: string,
): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: 'Supabase غير مُعدّ بعد.' };

  const { error } = await supabase
    .from('invitations')
    .update({ template_key: templateKey })
    .eq('id', id);

  return { error: error ? error.message : null };
}

export async function updateInvitationStatus(
  id: string,
  status: InvitationStatus,
): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: 'Supabase غير مُعدّ بعد.' };

  const { error } = await supabase
    .from('invitations')
    .update({
      status,
      published_at: status === 'published' ? new Date().toISOString() : null,
    })
    .eq('id', id);

  return { error: error ? error.message : null };
}

export async function getInvitationById(
  id: string,
): Promise<{ data: InvitationRow | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase.from('invitations').select('*').eq('id', id).maybeSingle();

  if (error) return { data: null, error: error.message };
  return { data: data ?? null, error: null };
}

export async function getPublicInvitationBySlug(
  slug: string,
  guestCode?: string | null,
): Promise<{ data: PublicInvitationPayload | null; configured: boolean; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { data: null, configured: false, error: null };
  }

  const cleanSlug = sanitizeSlug(slug);
  if (!cleanSlug) return { data: null, configured: true, error: null };

  const { data, error } = await supabase.rpc('get_public_invitation', {
    p_slug: cleanSlug,
    p_code: guestCode || null,
  });
  if (error) return { data: null, configured: true, error: error.message };
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { data: null, configured: true, error: null };
  }

  return {
    data: data as unknown as PublicInvitationPayload,
    configured: true,
    error: null,
  };
}
