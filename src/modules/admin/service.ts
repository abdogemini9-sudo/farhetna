import { getSupabaseClient, type AppRole, type Database } from '@/lib/supabase';

export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type AuditLogRow = Database['public']['Tables']['audit_logs']['Row'];

export interface PlatformOverview {
  total_users: number;
  total_events: number;
  total_invitations: number;
  published_invitations: number;
  total_guests: number;
  total_rsvps: number;
  pending_payments: number;
  total_ai_jobs: number;
}

export async function getPlatformOverview(): Promise<{
  data: PlatformOverview | null;
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase.rpc('admin_get_platform_overview');
  if (error) return { data: null, error: error.message };
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { data: null, error: null };
  }
  return { data: data as unknown as PlatformOverview, error: null };
}

export async function listAllProfiles(): Promise<{ data: ProfileRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function updateUserRole(
  userId: string,
  role: AppRole,
): Promise<{ error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: 'Supabase غير مُعدّ بعد.' };

  const { error } = await supabase.rpc('admin_update_user_role', {
    p_user_id: userId,
    p_role: role,
  });
  return { error: error ? error.message : null };
}

export async function listAuditLogs(): Promise<{ data: AuditLogRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}
