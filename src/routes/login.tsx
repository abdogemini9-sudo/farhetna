import { type FormEvent, useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { BrandLogo, Button, Card, EmptyState, ErrorState } from '@/components/ui';
import { buildNoIndexMeta } from '@/lib/seo';
import { sendPasswordResetEmail, signInWithEmail, useAuth } from '@/modules/auth';

export const Route = createFileRoute('/login')({
  head: () => ({ meta: buildNoIndexMeta('تسجيل الدخول | فرحتنا') }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { configured, user, refresh } = useAuth();
  const [mode, setMode] = useState<'signin' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (user) {
    return (
      <div className="mx-auto max-w-md py-10">
        <Card title="أهلاً بك في استوديو فرحتنا">
          <p className="mb-4 text-sm text-stone-600">
            تم تسجيل دخولك بحساب <strong dir="ltr">{user.email}</strong>.
          </p>
          <Button className="w-full" onClick={() => void navigate({ to: '/studio' })}>
            الدخول إلى استوديو التنفيذ ✨
          </Button>
        </Card>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    if (mode === 'reset') {
      const res = await sendPasswordResetEmail(email);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error ?? 'تعذر إرسال رابط استعادة كلمة المرور.');
        return;
      }
      setNotice('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.');
      setMode('signin');
      return;
    }

    const res = await signInWithEmail({ email, password });

    if (!res.ok) {
      setSubmitting(false);
      setError(res.error ?? 'تعذر إتمام العملية.');
      return;
    }

    await refresh();
    setSubmitting(false);
    await navigate({ to: '/studio' });
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <div className="flex flex-col items-center text-center">
        <BrandLogo size="lg" showTagline={false} />
        <h1 className="mt-4 font-serif text-3xl font-bold text-brand-900">
          {mode === 'signin' ? 'دخول إدارة فرحتنا' : 'استعادة كلمة المرور'}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          هذه الصفحة مخصصة لإدارة وفريق تنفيذ الدعوات فقط.
        </p>
      </div>

      {!configured ? (
        <EmptyState
          title="تسجيل الدخول يتطلب ربط Supabase"
          description="لم يتم العثور على VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env."
        />
      ) : (
        <Card>
          {error && (
            <div className="mb-4">
              <ErrorState title="تعذر إتمام الطلب" message={error} />
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-800"
            >
              {notice}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label htmlFor="auth-email" className="mb-1 block text-xs font-bold text-stone-700">
                البريد الإلكتروني
              </label>
              <input
                id="auth-email"
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="abdogemini9@gmail.com"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-800"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor="auth-pass" className="block text-xs font-bold text-stone-700">
                    كلمة المرور
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-[11px] font-bold text-brand-800"
                  >
                    {showPassword ? 'إخفاء' : 'إظهار 👁️'}
                  </button>
                </div>
                <input
                  id="auth-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-800"
                />
              </div>
            )}

            <Button type="submit" disabled={submitting} className="w-full" size="lg">
              {submitting
                ? 'جارٍ التنفيذ...'
                : mode === 'signin'
                  ? 'دخول إلى الاستوديو'
                  : 'إرسال رابط استعادة كلمة المرور'}
            </Button>

            {mode === 'signin' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setError(null);
                    setNotice(null);
                  }}
                  className="text-xs font-bold text-stone-500 hover:text-brand-800"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
            )}
          </form>
        </Card>
      )}
    </div>
  );
}
