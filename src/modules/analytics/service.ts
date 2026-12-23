import { getSupabaseClient } from '@/lib/supabase';

export interface InvitationAnalytics {
  total_views: number;
  unique_visitors: number;
  mobile_views: number;
  desktop_views: number;
  rsvp_total: number;
  rsvp_confirmed: number;
  rsvp_declined: number;
  expected_attendance: number;
}

export async function logPublicView(slug: string): Promise<void> {
  if (typeof window === 'undefined') return;
  const supabase = getSupabaseClient();
  if (!supabase) return;

  let visitorHash: string = crypto.randomUUID();
  try {
    const existing = window.localStorage.getItem('farhetna_visitor');
    if (existing) {
      visitorHash = existing;
    } else {
      window.localStorage.setItem('farhetna_visitor', visitorHash);
    }
  } catch {
    // Ignore storage restriction
  }

  const device = window.matchMedia('(max-width: 768px)').matches ? 'mobile' : 'desktop';
  await supabase.rpc('log_invitation_view', {
    p_slug: slug,
    p_visitor_hash: visitorHash,
    p_device: device,
    p_referrer: document.referrer || null,
  });
}

export async function getInvitationAnalytics(
  invitationId: string,
): Promise<{ data: InvitationAnalytics | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase.rpc('get_invitation_analytics', {
    p_invitation_id: invitationId,
  });

  if (error) return { data: null, error: error.message };
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { data: null, error: null };
  }

  return { data: data as unknown as InvitationAnalytics, error: null };
}
