import { z } from 'zod';
import { getSupabaseClient, type Database } from '@/lib/supabase';

export type AiJobRow = Database['public']['Tables']['ai_jobs']['Row'];
export type AiJobKind = Database['public']['Enums']['ai_job_kind'];

export const AI_JOB_KIND_LABELS: Record<AiJobKind, string> = {
  copy: 'كتابة نص الدعوة والتهاني',
  image: 'توليد خلفية أو تصميم صورة',
  sticker: 'توليد ملصقات وعناصر زخرفية',
  music: 'توليد موسيقى خلفية للدعوة',
};

export const submitAiJobSchema = z.object({
  kind: z.enum(['copy', 'image', 'sticker', 'music']),
  prompt: z
    .string()
    .trim()
    .min(5, 'يرجى كتابة وصف واضح لا يقل عن 5 أحرف')
    .max(1000, 'الوصف طويل جداً'),
  invitationId: z.string().uuid().optional().nullable(),
});

export type SubmitAiJobInput = z.infer<typeof submitAiJobSchema>;

export async function listMyAiJobs(): Promise<{ data: AiJobRow[]; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { data: [], error: 'Supabase غير مُعدّ بعد.' };

  const { data, error } = await supabase
    .from('ai_jobs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
}

/**
 * Invokes the server-side `ai-studio-generate` Supabase Edge Function.
 * Never calls AI providers from the browser and never fabricates mock AI results.
 */
export async function submitAiJob(
  input: SubmitAiJobInput,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = submitAiJobSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات الطلب غير صالحة' };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, error: 'Supabase غير مُعدّ بعد.' };
  }

  const { error } = await supabase.functions.invoke('ai-studio-generate', {
    body: {
      kind: parsed.data.kind,
      prompt: parsed.data.prompt,
      invitation_id: parsed.data.invitationId ?? null,
    },
  });

  if (error) {
    return {
      ok: false,
      error:
        'تعذر تشغيل خدمة الذكاء الاصطناعي حالياً. تأكد من نشر Edge Function (ai-studio-generate) وإعداد AI_PROVIDER_API_KEY على السيرفر.',
    };
  }

  return { ok: true };
}
