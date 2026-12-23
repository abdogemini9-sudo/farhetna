import { getSupabaseClient, type Database } from '@/lib/supabase';

export type PlanRow = Database['public']['Tables']['plans']['Row'];
export type SubscriptionRow = Database['public']['Tables']['subscriptions']['Row'];
export type PaymentRow = Database['public']['Tables']['payments']['Row'];

export async function listActivePlans(): Promise<{ data: PlanRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

export async function getMySubscription(
  ownerId: string,
): Promise<{ data: SubscriptionRow | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('owner_id', ownerId)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  return { data: data ?? null, error: null };
}

export async function listMyPayments(): Promise<{ data: PaymentRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

/**
 * Creates a strictly `pending` payment intent row in PostgreSQL.
 * Transitions to `paid` and subscription activation happen ONLY via the
 * verified server-side `payment-webhook` Edge Function or an Admin.
 */
export async function createPendingPaymentRequest(params: {
  ownerId: string;
  planKey: string;
  amountEgp: number;
  provider: 'paymob' | 'instapay_manual' | 'fawry';
}): Promise<{ data: PaymentRow | null; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: null, error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('payments')
    .insert({
      owner_id: params.ownerId,
      plan_key: params.planKey,
      amount_egp: params.amountEgp,
      provider: params.provider,
      status: 'pending',
    })
    .select('*')
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}
