import { getSupabaseClient, type Database } from '@/lib/supabase';

export type ResellerAccountRow = Database['public']['Tables']['reseller_accounts']['Row'];

export async function getMyResellerAccount(
  ownerId: string,
): Promise<{ data: ResellerAccountRow | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('reseller_accounts')
    .select('*')
    .eq('owner_id', ownerId)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  return { data: data ?? null, error: null };
}
