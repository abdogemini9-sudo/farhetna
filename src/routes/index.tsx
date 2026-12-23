import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, StatusBadge } from '@/components/ui';
import { getSupabaseConnectionState } from '@/lib/supabase';
import { FARHETNA_MODULES } from '@/modules';

export const Route = createFileRoute('/')({
  component: HomePage,
});

const STACK_ITEMS = [
  { label: 'الواجهة والإطار', value: 'React 19 + TypeScript (Strict) + TanStack Start SSR' },
  { label: 'التنسيق والهوية', value: 'Tailwind CSS v4 • Arabic RTL Default (ar-EG)' },
  {
    label: 'الباك-إند والبيانات',
    value: 'Supabase (PostgreSQL + Auth + RLS/RBAC + Storage + Edge Functions)',
  },
  {
    label: 'الاستضافة المستهدفة',
    value: 'Cloudflare Workers (@cloudflare/vite-plugin + Wrangler)',
  },
] as const;

function HomePage() {
  const supabase = getSupabaseConnectionState();

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-brand-800/15 bg-gradient-to-bl from-brand-900 via-brand-800 to-brand-950 p-7 text-ivory-50 shadow-md sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="brand">Phase 0 • Engineering Foundation</StatusBadge>
            <StatusBadge tone={supabase.configured ? 'success' : 'warning'}>
              {supabase.configured
                ? `Supabase جاهز (${supabase.urlHost})`
                : 'Supabase غير متصل بعد (وضع التأسيس)'}
            </StatusBadge>
          </div>

          <h1 className="font-serif text-3xl font-bold leading-snug sm:text-5xl">
            منصة فرحتنا — الأساس الهندسي للدعوات الرقمية المصرية
          </h1>
          <p className="text-sm leading-relaxed text-ivory-100/85 sm:text-base">
            بنية إنتاجية نظيفة وقابلة للتوسع مبنية بـ TanStack Start (SSR) وTypeScript الصارم
            وTailwind CSS وSupabase، مع دعم كامل للغة العربية (RTL) وعزل واضح بين 13 وحدة نطاقية دون
            بيانات وهمية أو تداخل مع الباك-إند.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/modules">
              <Button variant="secondary" size="lg">
                استعراض الـ 13 وحدة معمارية
              </Button>
            </Link>
            <Link to="/status">
              <Button
                variant="ghost"
                size="lg"
                className="border border-ivory-100/30 text-ivory-50 hover:bg-ivory-50/10 hover:text-ivory-50"
              >
                فحص جاهزية Supabase والبيئة
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Approved Stack & Architecture Snapshot */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card
          title="المكدس التقني المعتمد"
          subtitle="تكوين موحد ومضبوط لدعم SSR والأداء العالي والأمان."
        >
          <dl className="space-y-3">
            {STACK_ITEMS.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-brand-800/10 bg-ivory-50 px-4 py-3"
              >
                <dt className="text-xs font-bold text-brand-800">{item.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-stone-800" dir="auto">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card
          title="ملخص الجاهزية للمرحلة الأولى (Phase 1)"
          subtitle="التزام كامل بقواعد المرحلة التأسيسية (Phase 0)."
          action={
            <StatusBadge tone="neutral">{`${FARHETNA_MODULES.length} وحدة نطاقية`}</StatusBadge>
          }
        >
          <ul className="space-y-2.5 text-sm text-stone-700">
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <span>التطبيق يبني ويعمل بـ SSR باللغة العربية (`ar`) واتجاه `RTL` افتراضياً.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <span>عميل Supabase مُعرّف بأنواع صارمة مع التحقق من المتغيرات البيئية عبر Zod.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <span>مفتاح `SUPABASE_SERVICE_ROLE_KEY` معزول تماماً وغير مكشوف للواجهة.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <span>وثائق المشروع الكاملة (`docs/PRD.md` حتى `docs/TESTING.md`) جاهزة ومحدثة.</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
