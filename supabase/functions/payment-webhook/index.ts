// Supabase Edge Function: payment-webhook
// Verifies Egyptian payment gateway webhook signature (e.g. Paymob HMAC) server-side
// and activates subscriptions idempotently using SUPABASE_SERVICE_ROLE_KEY.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const webhookSecret = Deno.env.get('PAYMENT_WEBHOOK_SECRET');

  if (!supabaseUrl || !serviceRoleKey || !webhookSecret) {
    return new Response(
      JSON.stringify({
        code: 'PAYMENT_WEBHOOK_NOT_CONFIGURED',
        error: 'Payment webhook secrets are not configured on the server.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const signature = req.headers.get('x-farhetna-signature');
  if (!signature || signature !== webhookSecret) {
    return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const payload = (await req.json().catch(() => null)) as {
    payment_id?: string;
    provider_reference?: string;
    status?: 'paid' | 'failed';
  } | null;

  if (!payload?.payment_id || !payload.status) {
    return new Response(JSON.stringify({ error: 'Invalid payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: payment, error: fetchErr } = await adminClient
    .from('payments')
    .select('*')
    .eq('id', payload.payment_id)
    .single();

  if (fetchErr || !payment) {
    return new Response(JSON.stringify({ error: 'Payment not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (payment.status === 'paid') {
    return new Response(JSON.stringify({ ok: true, idempotent: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  await adminClient
    .from('payments')
    .update({
      status: payload.status,
      provider_reference: payload.provider_reference ?? null,
    })
    .eq('id', payment.id);

  if (payload.status === 'paid') {
    const { data: plan } = await adminClient
      .from('plans')
      .select('*')
      .eq('key', payment.plan_key)
      .single();

    await adminClient.from('subscriptions').upsert(
      {
        owner_id: payment.owner_id,
        plan_key: payment.plan_key,
        status: 'active',
        ai_credits_remaining: plan?.ai_credits ?? 0,
      },
      { onConflict: 'owner_id' },
    );

    await adminClient.from('audit_logs').insert({
      actor_id: payment.owner_id,
      action: 'payment.verified',
      target_type: 'payments',
      target_id: payment.id,
      metadata: { plan_key: payment.plan_key, amount_egp: payment.amount_egp },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
