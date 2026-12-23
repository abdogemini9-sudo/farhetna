// Supabase Edge Function: ai-studio-generate
// Runs strictly server-side (Deno). Never expose AI provider keys or Service Role Key in frontend.
// Deploy via: supabase functions deploy ai-studio-generate

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const aiProviderKey = Deno.env.get('AI_PROVIDER_API_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ error: 'Server environment is missing Supabase configuration.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const {
    data: { user },
    error: authError,
  } = await adminClient.auth.getUser(authHeader.slice(7));

  if (authError || !user) {
    return new Response(JSON.stringify({ error: 'Invalid session token' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (!aiProviderKey) {
    return new Response(
      JSON.stringify({
        code: 'AI_PROVIDER_NOT_CONFIGURED',
        error:
          'مزود الذكاء الاصطناعي غير مفعّل بعد على السيرفر. أضف AI_PROVIDER_API_KEY في Supabase Edge Function Secrets.',
      }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    kind?: 'copy' | 'image' | 'sticker' | 'music';
    prompt?: string;
    invitation_id?: string | null;
  } | null;

  if (!body?.kind || !body.prompt || body.prompt.trim().length < 5) {
    return new Response(JSON.stringify({ error: 'Invalid kind or prompt' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: job, error: insertError } = await adminClient
    .from('ai_jobs')
    .insert({
      owner_id: user.id,
      invitation_id: body.invitation_id ?? null,
      kind: body.kind,
      prompt: body.prompt.trim(),
      status: 'queued',
    })
    .select('*')
    .single();

  if (insertError) {
    return new Response(JSON.stringify({ error: insertError.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ job }), {
    status: 202,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
