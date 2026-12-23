import { type FormEvent, useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { BrandLogo, Button, Card, EmptyState, ErrorState } from '@/components/ui';
import { signInWithEmail, signUpWithEmail, useAuth } from '@/modules/auth';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { configured, user, refresh } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (user) {
    return (
      <div className="mx-auto max-w-md py-10">
        <Card title="أنت مسجل الدخول بالفعل">
          <p className="mb-4 text-sm text-stone-600">
            تم تسجيل دخولك بحساب <strong dir="ltr">{user.email}</strong>.
          </p>
          <Button onClick={() => void navigate({ to: '/dashboard' })}>
            الانتقال إلى لوحة التحكم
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

    const res =
      mode === 'signin'
        ? await signInWithEmail({ email, password })
        : await signUpWithEmail({ fullName, email, password });

    if (!res.ok) {
      setSubmitting(false);
      setError(res.error ?? 'تعذر إتمام العملية.');
      return;
    }

    if (res.needsEmailConfirmation) {
      setSubmitting(false);
      setNotice('تم إنشاء الحساب! يرجى تأكيد بريدك الإلكتروني ثم تسجيل الدخول.');
      setMode('signin');
      return;
    }

    await refresh();
    setSubmitting(false);
    await navigate({ to: '/dashboard' });
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <div className="flex flex-col items-center text-center">
        <BrandLogo size="lg" showTagline={false} />
        <h1 className="mt-4 font-serif text-3xl font-bold text-brand-900">
          {mode === 'signin' ? 'تسجيل الدخول إلى فرحتنا' : 'إنشاء حساب جديد'}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          صمّم وأدر دعوات مناسباتك السعيدة بكل سهولة وأمان.
        </p>
      </div>

      {!configured ? (
        <EmptyState
          title="تسجيل الدخول يتطلب ربط Supabase"
          description="لم يتم العثور على VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env. أضف بيانات مشروع Supabase ثم أعد تشغيل الخادم."
        />
      ) : (
        <Card>
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-ivory-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                mode === 'signin' ? 'bg-brand-800 text-ivory-50' : 'text-stone-700'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                mode === 'signup' ? 'bg-brand-800 text-ivory-50' : 'text-stone-700'
              }`}
            >
              حساب جديد
            </button>
          </div>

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
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="mb-1 block text-xs font-bold text-stone-700">
                  الاسم الكامل
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: أحمد محمد"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-800"
                />
              </div>
            )}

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
                placeholder="name@example.com"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-800"
              />
            </div>

            <div>
              <label htmlFor="auth-pass" className="mb-1 block text-xs font-bold text-stone-700">
                كلمة المرور
              </label>
              <input
                id="auth-pass"
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-800"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full" size="lg">
              {submitting ? 'جارٍ التنفيذ...' : mode === 'signin' ? 'دخول' : 'إنشاء الحساب'}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
