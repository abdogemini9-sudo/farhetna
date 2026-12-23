import { getSupabaseClient, type Database } from '@/lib/supabase';

export type OperatorInvitationRow = Database['public']['Tables']['invitations']['Row'];

export async function listOperatorInvitations(): Promise<{
  data: OperatorInvitationRow[];
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(60);

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}
