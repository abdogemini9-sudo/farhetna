import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import {
  AI_JOB_KIND_LABELS,
  listMyAiJobs,
  submitAiJob,
  type AiJobKind,
  type AiJobRow,
} from '@/modules/ai-studio';
import { useAuth } from '@/modules/auth';

export const Route = createFileRoute('/ai-studio')({
  component: AiStudioPage,
});

function AiStudioPage() {
  const { user, loading: authLoading, configured } = useAuth();
  const [jobs, setJobs] = useState<AiJobRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [kind, setKind] = useState<AiJobKind>('copy');
  const [prompt, setPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await listMyAiJobs();
    if (res.error) setError(res.error);
    setJobs(res.data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadJobs();
    }
  }, [user, loadJobs]);

  if (!configured) {
    return (
      <EmptyState
        title="استوديو الذكاء الاصطناعي بانتظار ربط Supabase"
        description="أضف متغيرات Supabase وانشر الدالة ai-studio-generate مع AI_PROVIDER_API_KEY على السيرفر."
      />
    );
  }

  if (authLoading) return <LoadingState label="جارٍ التحقق من الجلسة..." />;

  if (!user) {
    return (
      <EmptyState
        title="يرجى تسجيل الدخول لاستخدام AI Studio"
        description="طلبات الذكاء الاصطناعي محمية ومرتبطة بحسابك ورصيد باقتك."
        action={
          <Link to="/login">
            <Button>تسجيل الدخول</Button>
          </Link>
        }
      />
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    const res = await submitAiJob({ kind, prompt });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'تعذر إرسال الطلب.');
      return;
    }
    setPrompt('');
    setNotice('تم إرسال طلبك بنجاح إلى قائمة المعالجة عبر Supabase Edge Function.');
    await loadJobs();
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <StatusBadge tone="brand">AI Studio • Edge Functions</StatusBadge>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">
          استوديو الذكاء الاصطناعي للدعوات
        </h1>
        <p className="text-sm text-stone-600">
          توليد نصوص الدعوات والصور والملصقات والموسيقى يتم حصرياً عبر{' '}
          <code dir="ltr">ai-studio-generate</code> على السيرفر بدون أي مفاتيح في الواجهة.
        </p>
      </header>

      {error && <ErrorState message={error} />}
      {notice && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900"
        >
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="إنشاء طلب ذكاء اصطناعي جديد">
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">نوع المحتوى</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as AiJobKind)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm"
              >
                {(Object.entries(AI_JOB_KIND_LABELS) as [AiJobKind, string][]).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                الوصف المطلوب (Prompt)
              </label>
              <textarea
                rows={4}
                required
                minLength={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="مثال: اكتب نص دعوة زفاف مصرية راقية بأسماء أحمد وحسناء في قاعة لارين بمدينة نصر..."
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting ? 'جارٍ الإرسال للسيرفر...' : 'إرسال الطلب'}
            </Button>
          </form>
        </Card>

        <Card title={`سجل طلباتك (${jobs.length})`}>
          {loading ? (
            <LoadingState label="جارٍ تحميل السجل..." />
          ) : jobs.length === 0 ? (
            <EmptyState
              title="لا توجد طلبات بعد"
              description="ستظهر هنا نتائج النصوص والأصول المولّدة فور تفعيل مزود الذكاء الاصطناعي على السيرفر."
            />
          ) : (
            <ul className="space-y-3">
              {jobs.map((job) => (
                <li
                  key={job.id}
                  className="rounded-xl border border-brand-800/10 bg-ivory-50 p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-brand-900">{AI_JOB_KIND_LABELS[job.kind]}</strong>
                    <StatusBadge
                      tone={
                        job.status === 'completed'
                          ? 'success'
                          : job.status === 'failed'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {job.status}
                    </StatusBadge>
                  </div>
                  <p className="mt-1.5 text-xs text-stone-600">{job.prompt}</p>
                  {job.result_text && (
                    <p className="mt-2 rounded-lg bg-white p-2.5 text-xs text-stone-800">
                      {job.result_text}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
