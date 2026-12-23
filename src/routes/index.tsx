import { useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, StatusBadge } from '@/components/ui';
import { FARHETNA_TEMPLATES, type FarhetnaTemplatePreset } from '@/modules/invitations/presets';
import { generateQrDataUrl } from '@/modules/sharing';

export const Route = createFileRoute('/')({
  component: HomePage,
});

const FEATURES = [
  {
    icon: '✉️',
    title: 'ظرف تفاعلي باسم كل ضيف',
    desc: 'كل معزوم يفتح رابط دعوته يلاقي اسمه وترحيب خاص بيه على الظرف مع ختم الشمع الذهبي.',
  },
  {
    icon: '🌐',
    title: 'عربي أو إنجليزي + لغة الأسماء باختيارك',
    desc: 'حدد لغة الدعوة ولغة أسماء العروسين بشكل مستقل (عربي خط رقعة أو إنجليزي سيريف فاخر).',
  },
  {
    icon: '📍',
    title: 'خريطة Google Maps مدمجة وتقويم بقلب',
    desc: 'عد تنازلي لحظي وتقويم شهري بقلب على يوم الفرح وخريطة تفاعلية للقاعة وكتب الكتاب.',
  },
  {
    icon: '✅',
    title: 'تأكيد الحضور (RSVP) ودفتر التهاني',
    desc: 'ضيوفك يأكدوا حضورهم وعدد المرافقين ويكتبوا تهانيهم، وتتابع كل الأرقام من لوحة التحكم.',
  },
  {
    icon: '📱',
    title: 'مشاركة واتساب + كود QR + CSV',
    desc: 'ابعت الدعوة لكل ضيف على واتساب بضغطة واحدة مع كود QR خاص بيه وتصدير القائمة.',
  },
  {
    icon: '🎨',
    title: 'بدّل القالب في أي وقت بدون فقدان بياناتك',
    desc: 'جرّب 8 قوالب فاخرة مستوحاة من أرقى التصاميم العالمية وبدّل بينها بضغطة زر.',
  },
] as const;

const PLANS = [
  {
    name: 'باقة التجربة',
    price: '0',
    period: 'مجاناً • 3 أيام تجربة',
    featured: false,
    desc: 'أنشئ دعوتك مجاناً وعاينها على موبايلك وادفع فقط لما تعجبك.',
    perks: [
      'تجربة جميع الـ 8 قوالب الفاخرة',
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
      'جميع القوالب ومنها Minimalism V3 المخملي',
      'اختيار لغة الدعوة والأسماء (عربي / إنجليزي)',
      'حتى 500 ضيف بروابط شخصية وكود QR',
      'إحصائيات وتحليلات الحضور + تصدير CSV',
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
  const [qrModal, setQrModal] = useState<{
    tpl: FarhetnaTemplatePreset;
    dataUrl: string;
    url: string;
  } | null>(null);

  async function openDemoQr(tpl: FarhetnaTemplatePreset) {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://farhetna.dataanalysistopfoods.workers.dev';
    const url = `${origin}/demo/${tpl.key}`;
    const dataUrl = await generateQrDataUrl(url);
    setQrModal({ tpl, dataUrl, url });
  }

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-brand-800/15 bg-gradient-to-bl from-brand-900 via-brand-800 to-brand-950 p-7 text-ivory-50 shadow-lg sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-500/15 px-3.5 py-1 text-xs font-bold text-ivory-100">
              ✨ جديد: قالب Minimalism V3 - المخمل العنابي بالأقواس الملكية
            </span>

            <h1 className="font-serif text-3xl font-bold leading-snug sm:text-5xl">
              نصمّم وننفّذ دعوة فرحك الرقمية
              <br />
              <span className="text-gold-500">بفخامة الظرف الملكي</span> وتوصلك جاهزة
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-ivory-100/85 sm:text-base">
              استعرض نماذجنا الفاخرة واختار التصميم اللي يعجبك، وكلمنا على واتساب ننفّذلك الدعوة
              كاملة بصورة العروسين + استيكر واتساب بالزغروطة واللينك + خريطة القاعة وتأكيد الحضور.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={
                  'https://wa.me/?text=' +
                  encodeURIComponent('أهلاً منصة فرحتنا! عاوز أطلب تنفيذ دعوة رقمية لمناسبتي 🎉')
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-base font-bold text-white no-underline shadow-md transition-colors hover:bg-emerald-500"
              >
                اطلب دعوتك الآن عبر واتساب 💬
              </a>
              <Link to="/demo/$tpl" params={{ tpl: 'minimalism-v3-dark-red' }}>
                <Button variant="secondary" size="lg">
                  شاهد النماذج لايف
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs font-bold text-ivory-100/80">
              <span>✓ دعوة + صورة العروسين + استيكر واتساب بالزغروطة</span>
              <span>✓ أسماء عربي أو إنجليزي باختيارك</span>
              <span>✓ تنفيذ وتسليم سريع</span>
            </div>
          </div>

          {/* Minimalism V3 Arched Velvet Phone Mockup */}
          <div className="flex justify-center lg:col-span-5">
            <div className="w-72 rounded-[2.2rem] border-4 border-gold-500/40 bg-[#460D13] p-3.5 shadow-2xl">
              <div className="rounded-t-[110px] rounded-b-3xl border border-gold-500/45 bg-ivory-100 px-5 py-8 text-center text-brand-800 shadow-inner">
                <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-gold-500 text-xs font-extrabold text-brand-900 shadow-md">
                  ♥♥
                </div>
                <div className="mb-3 rounded-xl border border-brand-800/20 bg-brand-800/5 px-3 py-1.5">
                  <div className="text-[10px] opacity-75">دعوة خاصة لحضرة</div>
                  <div className="text-xs font-extrabold">أ. محمود عبدالله</div>
                </div>
                <p className="text-[10px] font-bold tracking-widest uppercase opacity-75">
                  SAVE THE DATE
                </p>
                <div className="mt-1 font-serif text-3xl font-bold leading-tight">
                  أحمد &amp; حسناء
                </div>
                <p className="mt-2 text-[11px] font-semibold opacity-80">قاعة لارين • مدينة نصر</p>
                <Link
                  to="/demo/$tpl"
                  params={{ tpl: 'minimalism-v3-dark-red' }}
                  className="mt-5 inline-block rounded-full bg-brand-800 px-6 py-2 text-xs font-bold text-ivory-50 no-underline shadow-sm hover:bg-brand-700"
                >
                  افتح الدعوة
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 ChungDoi-Inspired Luxury Templates Gallery */}
      <section id="templates" className="space-y-6">
        <div className="text-center">
          <StatusBadge tone="brand">8 قوالب فاخرة • بدّل القالب في أي وقت</StatusBadge>
          <h2 className="mt-3 font-serif text-3xl font-bold text-brand-900 sm:text-4xl">
            معرض القوالب الملكية
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-stone-600">
            اضغط «معاينة حية» لتجربة القالب وتبديل لغة الأسماء (عربي / إنجليزي)، أو اضغط «QR» لمسح
            الكود ومعاينته على موبايلك فوراً.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FARHETNA_TEMPLATES.map((tpl) => {
            const isArched =
              tpl.theme.layoutStyle === 'arched-velvet' ||
              tpl.theme.layoutStyle === 'arched-minimal';
            return (
              <div
                key={tpl.key}
                className="flex flex-col overflow-hidden rounded-2xl border border-brand-800/12 bg-white shadow-xs transition-transform hover:-translate-y-0.5"
              >
                <div
                  className="relative grid place-items-center px-4 py-7"
                  style={{
                    background:
                      tpl.theme.layoutStyle === 'arched-velvet'
                        ? `radial-gradient(circle at 50% 25%, #63161e, ${tpl.theme.bg})`
                        : `radial-gradient(circle at 50% 25%, ${tpl.theme.accent ?? '#511419'}, #1c070a)`,
                  }}
                >
                  <span className="absolute top-2.5 start-2.5 rounded-full bg-ivory-50/95 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-900">
                    {tpl.badgeAr}
                  </span>
                  <div
                    className={`w-40 px-3.5 py-5 text-center shadow-lg ${
                      isArched ? 'rounded-t-[72px] rounded-b-xl' : 'rounded-xl'
                    }`}
                    style={{
                      backgroundColor: tpl.theme.surface ?? tpl.theme.bg,
                      color: tpl.theme.accent,
                      border: `1px solid ${tpl.theme.gold ?? '#C89F5C'}66`,
                    }}
                  >
                    <div
                      className="mx-auto mb-2 grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold text-ivory-50"
                      style={{ backgroundColor: tpl.theme.accent }}
                    >
                      ♥♥
                    </div>
                    <div className="text-[10px] font-bold opacity-75">{tpl.sampleEventAr}</div>
                    <div className="mt-1 font-serif text-lg font-bold">
                      {tpl.sampleGroomAr} &amp; {tpl.sampleBrideAr}
                    </div>
                    <div className="text-[10px] italic opacity-70" dir="ltr">
                      {tpl.sampleGroomEn} &amp; {tpl.sampleBrideEn}
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-sm font-extrabold text-brand-900">{tpl.nameAr}</h3>
                  <p className="text-[11px] font-semibold text-stone-400" dir="ltr">
                    {tpl.nameEn}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {tpl.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-ivory-100 px-2 py-0.5 text-[10px] font-bold text-brand-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-stone-600">
                    {tpl.descriptionAr}
                  </p>
                  <div className="mt-4 flex gap-1.5">
                    <Link to="/demo/$tpl" params={{ tpl: tpl.key }} className="flex-1">
                      <Button size="sm" className="w-full">
                        معاينة حية
                      </Button>
                    </Link>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void openDemoQr(tpl)}
                      title="امسح QR للمعاينة على موبايلك"
                    >
                      QR
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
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
            ابدأ مجاناً وعاين دعوتك على موبايلك، وادفع فقط لما تعجبك.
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

      {/* Demo QR Code Modal */}
      {qrModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setQrModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-brand-900">{qrModal.tpl.nameAr}</h3>
            <p className="mt-1 text-xs text-stone-600">
              امسح الكود بكاميرا موبايلك لمعاينة القالب لايف على تليفونك
            </p>
            <img
              src={qrModal.dataUrl}
              alt={`QR ${qrModal.tpl.nameAr}`}
              className="mx-auto my-4 h-56 w-56 rounded-2xl border border-brand-800/15 p-2"
            />
            <div className="flex gap-2">
              <Link
                to="/demo/$tpl"
                params={{ tpl: qrModal.tpl.key }}
                className="flex-1"
                onClick={() => setQrModal(null)}
              >
                <Button className="w-full" size="sm">
                  فتح المعاينة الآن
                </Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={() => setQrModal(null)}>
                إغلاق
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
