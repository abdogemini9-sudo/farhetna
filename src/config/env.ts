import { z } from 'zod';

/**
 * Public (browser-safe) environment schema.
 * Note: SUPABASE_SERVICE_ROLE_KEY is intentionally excluded here and must NEVER
 * be prefixed with VITE_ or referenced in frontend code.
 */
const publicEnvSchema = z.object({
  VITE_APP_NAME: z.string().trim().min(1).default('فرحتنا'),
  VITE_APP_URL: z.string().trim().url().default('http://localhost:3000'),
  VITE_DEFAULT_LOCALE: z.string().trim().min(2).default('ar-EG'),
  VITE_SUPABASE_URL: z.string().trim().url().optional().or(z.literal('')),
  VITE_SUPABASE_ANON_KEY: z.string().trim().min(20).optional().or(z.literal('')),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export interface EnvValidationResult {
  env: PublicEnv;
  isSupabaseConfigured: boolean;
  warnings: string[];
}

function readRawPublicEnv(): Record<string, string | undefined> {
  const metaEnv =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {};

  return {
    VITE_APP_NAME: metaEnv.VITE_APP_NAME,
    VITE_APP_URL: metaEnv.VITE_APP_URL,
    VITE_DEFAULT_LOCALE: metaEnv.VITE_DEFAULT_LOCALE,
    VITE_SUPABASE_URL: metaEnv.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: metaEnv.VITE_SUPABASE_ANON_KEY,
  };
}

export function getPublicEnv(): EnvValidationResult {
  const raw = readRawPublicEnv();
  const parsed = publicEnvSchema.safeParse(raw);
  const warnings: string[] = [];

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      warnings.push(`${issue.path.join('.')}: ${issue.message}`);
    }
    return {
      env: {
        VITE_APP_NAME: 'فرحتنا',
        VITE_APP_URL: 'http://localhost:3000',
        VITE_DEFAULT_LOCALE: 'ar-EG',
        VITE_SUPABASE_URL: '',
        VITE_SUPABASE_ANON_KEY: '',
      },
      isSupabaseConfigured: false,
      warnings,
    };
  }

  const supabaseUrl = parsed.data.VITE_SUPABASE_URL ?? '';
  const supabaseAnonKey = parsed.data.VITE_SUPABASE_ANON_KEY ?? '';
  const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

  if (!isSupabaseConfigured) {
    warnings.push(
      'متغيرات Supabase العامة (VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY) غير مُعدّة بعد. التطبيق يعمل في وضع التأسيس فقط بدون اتصال بقاعدة البيانات.',
    );
  }

  return {
    env: parsed.data,
    isSupabaseConfigured,
    warnings,
  };
}
