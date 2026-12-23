import { z } from 'zod';
import { getSupabaseClient, type Database } from '@/lib/supabase';

export type GuestRow = Database['public']['Tables']['guests']['Row'];

export const GUEST_GROUPS = [
  'عائلة العريس',
  'عائلة العروس',
  'الأصدقاء',
  'زملاء العمل',
  'عام',
] as const;

export const createGuestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'اسم الضيف يجب أن يكون حرفين على الأقل')
    .max(100, 'اسم الضيف طويل جداً'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  guestGroup: z.string().trim().min(1).default('عام'),
  greeting: z.string().trim().max(60).optional().or(z.literal('')),
});

export type CreateGuestInput = z.infer<typeof createGuestSchema>;

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)] ?? 'A';
  }
  return out;
}

export async function listGuestsByInvitation(
  invitationId: string,
): Promise<{ data: GuestRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('guests')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function createGuest(
  ownerId: string,
  invitationId: string,
  input: CreateGuestInput,
): Promise<{ data: GuestRow | null; error: string | null }> {
  const parsed = createGuestSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0]?.message ?? 'بيانات الضيف غير صالحة' };
  }

  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('guests')
    .insert({
      owner_id: ownerId,
      invitation_id: invitationId,
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      guest_group: parsed.data.guestGroup,
      greeting: parsed.data.greeting || null,
      invite_code: generateInviteCode(),
    })
    .select('*')
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function deleteGuest(id: string): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: 'Supabase غير مُعدّ بعد.' };

  const { error } = await supabase.from('guests').delete().eq('id', id);
  return { error: error ? error.message : null };
}

export function buildGuestsCsv(guests: GuestRow[]): string {
  const escape = (val: string | number | null) => {
    const s = String(val ?? '');
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ['الاسم', 'المجموعة', 'الهاتف', 'كود الدعوة', 'حالة الرد', 'عدد الحضور'];
  const rows = guests.map((g) => [
    escape(g.full_name),
    escape(g.guest_group),
    escape(g.phone),
    escape(g.invite_code),
    escape(g.rsvp_status),
    escape(g.party_size),
  ]);
  return '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
