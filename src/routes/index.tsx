import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, StatusBadge } from '@/components/ui';
import { FARHETNA_TEMPLATES } from '@/modules/invitations/presets';

export const Route = createFileRoute('/')({
  component: HomePage,
});

const FEATURES = [
  {
    icon: '✉️',
    title: 'ظرف تفاعلي باسم كل ضيف',
    desc: 'كل معزوم يفتح رابط دعوته يلاقي اسمه وترحيب خاص بيه على الظرف مع ختم الشمع والقلوب المتحركة.',
  },
  {
    icon: '📍',
    title: 'خريطة القاعة وكتب الكتاب',
    desc: 'تفاصيل الموعد والمكان مع رابط مباشر لخرائط جوجل عشان ضيوفك يوصلوا بسهولة بدون أي لخبطة.',
  },
  {
    icon: '✅',
    title: 'تأكيد الحضور الفوري (RSVP)',
    desc: 'ضيوفك يأكدوا حضورهم وعدد المرافقين في ثواني، وتتابع العدد الإجمالي لحظة بلحظة من لوحة التحكم.',
  },
  {
    icon: '📱',
    title: 'مشاركة واتساب + كود QR + CSV',
    desc: 'ابعت الدعوة لكل ضيف على واتساب بضغطة واحدة مع كود QR خاص بيه وتصدير القائمة لملف إكسل.',
  },
  {
    icon: '📊',
    title: 'إحصائيات وتحليلات حية',
    desc: 'اعرف كام ضيف فتح الدعوة، نسبة الحضور المتوقعة، وتوزيع الزيارات من الموبايل والديسكتوب.',
  },
  {
    icon: '✨',
    title: 'استوديو الذكاء الاصطناعي',
    desc: 'صياغة كلمات الدعوة والتهاني والأفكار الإبداعية لتناسب طابع فرحك أو خطوبتك بكل سهولة.',
  },
] as const;

const PLANS = [
  {
    name: 'باقة التجربة',
    price: '0',
    period: 'مجاناً',
    featured: false,
    desc: 'جرّب المنصة وصمّم دعوتك وعاينها قبل النشر.',
    perks: [
      'تجربة القوالب المصرية الفاخرة',
      'دعوة واحدة حتى 15 ضيف',
      'تأكيد الحضور الفوري (RSVP)',
      'مشاركة مباشرة على واتساب',
    ],
    cta: 'ابدأ مجاناً الآن',
    to: '/login' as const,
  },
  {
    name: 'باقة الزفاف الملكي',
    price: '299',
    period: 'ج.م / للمناسبة',
    featured: true,
    badge: 'الأكثر اختياراً في مصر',
    desc: 'كل ما تحتاجه لفرحك أو خطوبتك بدعوة فخمة تفضل ذكرى.',
    perks: [
      'دعوة كاملة بظرف تفاعلي باسم كل ضيف',
      'حتى 500 ضيف بروابط شخصية وكود QR',
      'إحصائيات وتحليلات الحضور الكاملة',
      'تصدير قائمة الضيوف والردود CSV',
      'رصيد في استوديو الذكاء الاصطناعي',
    ],
    cta: 'صمّم دعوتك الآن',
    to: '/billing' as const,
  },
  {
    name: 'باقة القاعات ومنظمي الحفلات',
    price: '999',
    period: 'ج.م / شهرياً',
    featured: false,
    desc: 'لقاعات الأفراح ومخططي الحفلات لإدارة دعوات العملاء.',
    perks: [
      'حتى 15 دعوة شهرياً لعملائك',
      'بوابة شركاء مخصصة لمتابعة الحصة',
      'إدارة ضيوف وتحليلات غير محدودة',
      'أولوية الدعم الفني عبر واتساب',
    ],
    cta: 'اشترك كبوابة شركاء',
    to: '/billing' as const,
  },
] as const;

function HomePage() {
  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-brand-800/15 bg-gradient-to-bl from-brand-900 via-brand-800 to-brand-950 p-7 text-ivory-50 shadow-lg sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-500/15 px-3.5 py-1 text-xs font-bold text-ivory-100">
              ✨ منصة الدعوات الرقمية المصرية الأولى
            </span>

            <h1 className="font-serif text-3xl font-bold leading-snug sm:text-5xl">
              صمّم دعوة فرحك الرقمية
              <br />
              <span className="text-gold-500">بفخامة الظرف الملكي</span> في دقائق
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-ivory-100/85 sm:text-base">
              بدّل الدعوات التقليدية بدعوة تفاعلية راقية تُفتح بظرف وختم شمع باسم كل ضيف، مع خريطة
              القاعة، تأكيد الحضور الفوري، مشاركة واتساب بضغطة زر، وكود QR لكل معزوم.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/demo/$tpl" params={{ tpl: 'dark-red' }}>
                <Button variant="secondary" size="lg">
                  جرّب الدعوة الحية الآن
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button
                  variant="ghost"
                  size="lg"
                  className="border border-ivory-100/35 text-ivory-50 hover:bg-ivory-50/10 hover:text-ivory-50"
                >
                  ابدأ تصميم دعوتك مجاناً
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs font-bold text-ivory-100/80">
              <span>✓ تفتح على واتساب بدون تطبيق</span>
              <span>✓ اسم كل ضيف على الظرف</span>
              <span>✓ جاهزة في 5 دقائق</span>
            </div>
          </div>

          {/* Interactive Phone Mockup */}
          <div className="flex justify-center lg:col-span-5">
            <div className="w-72 rounded-[2.2rem] border-4 border-gold-500/35 bg-brand-950 p-3 shadow-2xl">
              <div className="rounded-[1.6rem] bg-ivory-100 px-5 py-8 text-center text-brand-800">
                <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-brand-800 text-lg text-ivory-50 shadow-md">
                  ♥
                </div>
                <div className="mb-3 rounded-xl border border-brand-800/20 bg-brand-800/5 px-3 py-2">
                  <div className="text-[11px] opacity-75">دعوة خاصة لحضرة</div>
                  <div className="text-sm font-extrabold">أ. محمود عبدالله</div>
                </div>
                <p className="text-[11px] font-bold opacity-75">حفل زفاف</p>
                <div className="mt-1 font-serif text-3xl font-bold leading-tight">
                  أحمد &amp; حسناء
                </div>
                <p className="mt-2 text-xs font-semibold opacity-80">قاعة لارين • مدينة نصر</p>
                <Link
                  to="/demo/$tpl"
                  params={{ tpl: 'dark-red' }}
                  className="mt-5 inline-block rounded-full bg-brand-800 px-6 py-2 text-xs font-bold text-ivory-50 no-underline shadow-sm hover:bg-brand-700"
                >
                  افتح الدعوة
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Egyptian Templates Showcase */}
      <section id="templates" className="space-y-6">
        <div className="text-center">
          <StatusBadge tone="brand">تصاميم مختارة للأفراح والمناسبات المصرية</StatusBadge>
          <h2 className="mt-3 font-serif text-3xl font-bold text-brand-900 sm:text-4xl">
            اختر القالب اللي يعبر عن ذوقك
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-stone-600">
            اضغط على «معاينة حية» لتجربة أي قالب بالظرف التفاعلي وتأكيد الحضور قبل ما تبدأ تصميمك.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FARHETNA_TEMPLATES.map((tpl) => (
            <div
              key={tpl.key}
              className="flex flex-col overflow-hidden rounded-2xl border border-brand-800/12 bg-white shadow-xs transition-transform hover:-translate-y-0.5"
            >
              <div
                className="relative grid place-items-center px-5 py-7"
                style={{
                  background: `radial-gradient(circle at 50% 25%, ${tpl.theme.accent ?? '#511419'}, #1c070a)`,
                }}
              >
                <span className="absolute top-3 start-3 rounded-full bg-ivory-50/95 px-2.5 py-0.5 text-[11px] font-extrabold text-brand-900">
                  {tpl.badgeAr}
                </span>
                <div
                  className="w-44 rounded-xl px-4 py-5 text-center shadow-lg"
                  style={{ backgroundColor: tpl.theme.bg, color: tpl.theme.accent }}
                >
                  <div
                    className="mx-auto mb-2 grid h-7 w-7 place-items-center rounded-full text-xs text-ivory-50"
                    style={{ backgroundColor: tpl.theme.accent }}
                  >
                    ♥
                  </div>
                  <div className="text-[11px] font-bold opacity-75">{tpl.sampleEventAr}</div>
                  <div className="mt-1 font-serif text-xl font-bold">
                    {tpl.sampleGroom} &amp; {tpl.sampleBride}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-extrabold text-brand-900">{tpl.nameAr}</h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-stone-600">
                  {tpl.descriptionAr}
                </p>
                <div className="mt-4 flex gap-2">
                  <Link to="/demo/$tpl" params={{ tpl: tpl.key }} className="flex-1">
                    <Button size="sm" className="w-full">
                      معاينة حية
                    </Button>
                  </Link>
                  <Link to="/dashboard" className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      استخدم القالب
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="space-y-6">
        <div className="text-center">
          <StatusBadge tone="brand">مصممة لعادات الأفراح في مصر</StatusBadge>
          <h2 className="mt-3 font-serif text-3xl font-bold text-brand-900 sm:text-4xl">
            كل تفصيلة ضيوفك هيحبوها
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title}>
              <div className="mb-3 text-2xl" aria-hidden="true">
                {f.icon}
              </div>
              <h3 className="text-base font-extrabold text-brand-900">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Section (EGP) */}
      <section id="pricing" className="space-y-6">
        <div className="text-center">
          <StatusBadge tone="brand">باقات واضحة بالجنيه المصري</StatusBadge>
          <h2 className="mt-3 font-serif text-3xl font-bold text-brand-900 sm:text-4xl">
            اختر الباقة المناسبة لمناسبتك
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-stone-600">
            ابدأ مجاناً وعاين دعوتك، ورقّي وقت ما تكون جاهز تشاركها مع كل ضيوفك.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-3xl border p-6 ${
                plan.featured
                  ? 'border-brand-800 bg-gradient-to-b from-brand-800 to-brand-950 text-ivory-50 shadow-xl'
                  : 'border-brand-800/12 bg-white text-stone-900 shadow-xs'
              }`}
            >
              {'badge' in plan && plan.badge && (
                <span className="absolute -top-3 start-6 rounded-full bg-gold-500 px-3 py-0.5 text-xs font-extrabold text-brand-950">
                  {plan.badge}
                </span>
              )}
              <h3 className="text-lg font-extrabold">{plan.name}</h3>
              <p
                className={`mt-1 text-xs ${plan.featured ? 'text-ivory-100/80' : 'text-stone-600'}`}
              >
                {plan.desc}
              </p>
              <div className="my-5 flex items-baseline gap-2">
                <strong className="text-4xl font-extrabold">{plan.price}</strong>
                <span className="text-xs opacity-80">{plan.period}</span>
              </div>
              <ul className="mb-6 flex-1 space-y-2 text-xs font-semibold">
                {plan.perks.map((perk) => (
                  <li key={perk}>✓ {perk}</li>
                ))}
              </ul>
              <Link to={plan.to}>
                <Button
                  variant={plan.featured ? 'secondary' : 'primary'}
                  className="w-full"
                  size="md"
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
