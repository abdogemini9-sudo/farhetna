import { z } from 'zod';
import { getSupabaseClient, type Database } from '@/lib/supabase';

export type RsvpResponseRow = Database['public']['Tables']['rsvp_responses']['Row'];

export const submitRsvpSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, 'يرجى كتابة الاسم (حرفين على الأقل)')
    .max(100, 'الاسم طويل جداً'),
  attending: z.boolean(),
  partySize: z.number().int().min(0).max(20).default(1),
  message: z.string().trim().max(500).optional().or(z.literal('')),
  guestCode: z.string().trim().optional().nullable(),
});

export type SubmitRsvpInput = z.infer<typeof submitRsvpSchema>;

export async function submitPublicRsvp(
  slug: string,
  input: SubmitRsvpInput,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = submitRsvpSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات الرد غير صالحة' };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, error: 'الخدمة غير متصلة بقاعدة البيانات بعد.' };
  }

  const { error } = await supabase.rpc('submit_rsvp', {
    p_slug: slug,
    p_name: parsed.data.guestName,
    p_attending: parsed.data.attending,
    p_party: parsed.data.attending ? Math.max(1, parsed.data.partySize) : 0,
    p_message: parsed.data.message || null,
    p_code: parsed.data.guestCode || null,
  });

  if (error) {
    return { ok: false, error: 'تعذر تسجيل الرد الآن، يرجى المحاولة مرة أخرى.' };
  }

  return { ok: true };
}

export async function listRsvpResponses(
  invitationId: string,
): Promise<{ data: RsvpResponseRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('rsvp_responses')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}
