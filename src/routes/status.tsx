import { createFileRoute } from '@tanstack/react-router';
import { Card, EmptyState, StatusBadge } from '@/components/ui';
import { getPublicEnv } from '@/config/env';
import { getSupabaseConnectionState } from '@/lib/supabase';

export const Route = createFileRoute('/status')({
  component: StatusPage,
});

function StatusPage() {
  const { env } = getPublicEnv();
  const supabase = getSupabaseConnectionState();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <StatusBadge tone={supabase.configured ? 'success' : 'warning'}>
          {supabase.configured ? 'Supabase مهيأ' : 'بانتظار إعداد Supabase'}
        </StatusBadge>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">
          حالة البيئة والاتصال بقاعدة البيانات
        </h1>
        <p className="text-sm text-stone-600">
          فحص شفاف لإعدادات البيئة العامة بدون عرض أي مفاتيح سرية وبدون استخدام أي بيانات وهمية.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="إعدادات التطبيق العامة">
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <dt className="font-bold text-stone-600">اسم التطبيق</dt>
              <dd className="font-bold text-brand-900">{env.VITE_APP_NAME}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <dt className="font-bold text-stone-600">اللغة والاتجاه الافتراضي</dt>
              <dd className="font-semibold text-stone-800">{env.VITE_DEFAULT_LOCALE} (RTL)</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="font-bold text-stone-600">رابط التطبيق</dt>
              <dd dir="ltr" className="font-mono text-xs text-stone-700">
                {env.VITE_APP_URL}
              </dd>
            </div>
          </dl>
        </Card>

        <Card title="حالة Supabase">
          {supabase.configured ? (
            <div className="space-y-3 text-sm">
              <p className="font-bold text-emerald-800">تم اكتشاف متغيرات الاتصال العامة بنجاح.</p>
              <p className="text-stone-600">
                المضيف المستهدف:{' '}
                <code dir="ltr" className="rounded bg-ivory-200 px-1.5 py-0.5 text-xs">
                  {supabase.urlHost}
                </code>
              </p>
            </div>
          ) : (
            <EmptyState
              title="لم يتم ربط مشروع Supabase بعد"
              description="انسخ ملف .env.example إلى .env وأضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY من لوحة تحكم Supabase لبدء العمل في المرحلة الأولى."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
