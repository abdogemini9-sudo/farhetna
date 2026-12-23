import type { Session, User } from '@supabase/supabase-js';
import { z } from 'zod';
import { getSupabaseClient, type Database } from '@/lib/supabase';

export type UserProfile = Database['public']['Tables']['profiles']['Row'];

export const signInSchema = z.object({
  email: z.string().trim().email('يرجى إدخال بريد إلكتروني صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
});

export const signUpSchema = signInSchema.extend({
  fullName: z.string().trim().min(2, 'الاسم يجب أن يكون حرفين على الأقل').max(80, 'الاسم طويل جداً'),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

const NOT_CONFIGURED_MSG =
  'لم يتم ربط مشروع Supabase بعد. أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env أولاً.';

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (lower.includes('email not confirmed')) {
    return 'البريد الإلكتروني غير مؤكد بعد. يرجى التحقق من بريدك أو التواصل مع الدعم.';
  }
  if (lower.includes('user already registered')) {
    return 'هذا البريد الإلكتروني مسجّل بالفعل. جرّب تسجيل الدخول بدلاً من إنشاء حساب جديد.';
  }
  if (lower.includes('rate limit')) {
    return 'تم تجاوز عدد المحاولات المسموح به مؤقتاً. انتظر دقيقة وحاول مرة أخرى.';
  }
  if (lower.includes('password should be at least')) {
    return 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.';
  }
  return message;
}

export async function signInWithEmail(input: SignInInput): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات الدخول غير صالحة' };
  }

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED_MSG };

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      ok: false,
      error: translateAuthError(error.message),
    };
  }

  return { ok: true };
}

export async function signUpWithEmail(input: SignUpInput): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'بيانات التسجيل غير صالحة' };
  }

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED_MSG };

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return { ok: false, error: translateAuthError(error.message) };
  }

  return {
    ok: true,
    needsEmailConfirmation: !data.session,
  };
}

export async function signOut(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function sendPasswordResetEmail(email: string): Promise<AuthActionResult> {
  const clean = email.trim();
  if (!clean || !clean.includes('@')) {
    return { ok: false, error: 'يرجى كتابة بريد إلكتروني صحيح أولاً.' };
  }
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED_MSG };

  const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(clean, { redirectTo });
  if (error) return { ok: false, error: translateAuthError(error.message) };
  return { ok: true };
}

export async function updateMyPassword(newPassword: string): Promise<AuthActionResult> {
  if (newPassword.length < 6) {
    return { ok: false, error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.' };
  }
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED_MSG };

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: translateAuthError(error.message) };
  return { ok: true };
}

export async function fetchSessionAndProfile(): Promise<{
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { session: null, user: null, profile: null };

  const { data: sessionData } = await supabase.auth.getSession();
  const session = sessionData.session;
  const user = session?.user ?? null;

  if (!user) return { session: null, user: null, profile: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  return { session, user, profile: profile ?? null };
}
