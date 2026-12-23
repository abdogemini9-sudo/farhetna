import { z } from 'zod';
import { getSupabaseClient, type Database, type EventCategoryKey } from '@/lib/supabase';

export type EventRow = Database['public']['Tables']['events']['Row'];

export const EVENT_CATEGORY_LABELS: Record<EventCategoryKey, string> = {
  wedding: 'حفل زفاف',
  engagement: 'حفل خطوبة',
  katb_ketab: 'كتب كتاب',
  birthday: 'عيد ميلاد',
  graduation: 'حفل تخرج',
  other: 'مناسبة خاصة',
};

export const createEventSchema = z.object({
  category: z.enum(['wedding', 'engagement', 'katb_ketab', 'birthday', 'graduation', 'other']),
  title: z
    .string()
    .trim()
    .min(2, 'عنوان المناسبة يجب أن يكون حرفين على الأقل')
    .max(140, 'عنوان المناسبة طويل جداً'),
  startsAt: z.string().trim().optional().or(z.literal('')),
  venueName: z.string().trim().max(140).optional().or(z.literal('')),
  venueAddress: z.string().trim().max(240).optional().or(z.literal('')),
  mapUrl: z
    .string()
    .trim()
    .url('رابط الخريطة يجب أن يكون رابطاً صحيحاً يبدأ بـ https://')
    .refine((v) => v.startsWith('https://'), 'رابط الخريطة يجب أن يبدأ بـ https://')
    .optional()
    .or(z.literal('')),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export async function listMyEvents(): Promise<{ data: EventRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function createEvent(
  ownerId: string,
  input: CreateEventInput,
): Promise<{ data: EventRow | null; error: string | null }> {
  const parsed = createEventSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'بيانات المناسبة غير صالحة' };
  }

  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const startsAtIso = parsed.data.startsAt ? new Date(parsed.data.startsAt).toISOString() : null;

  const { data, error } = await supabase
    .from('events')
    .insert({
      owner_id: ownerId,
      category: parsed.data.category,
      title: parsed.data.title,
      starts_at: startsAtIso,
      venue_name: parsed.data.venueName || null,
      venue_address: parsed.data.venueAddress || null,
      map_url: parsed.data.mapUrl || null,
    })
    .select('*')
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function deleteEvent(id: string): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: 'Supabase غير مُعدّ بعد.' };

  const { error } = await supabase.from('events').delete().eq('id', id);
  return { error: error ? error.message : null };
}
