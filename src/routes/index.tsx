import { useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, StatusBadge } from '@/components/ui';
import { ARAB_REGIONS, buildHomeJsonLd, SEO_FAQS, SITE_URL } from '@/lib/seo';
import { FARHETNA_TEMPLATES, type FarhetnaTemplatePreset } from '@/modules/invitations/presets';
import { generateQrDataUrl } from '@/modules/sharing';

export const Route = createFileRoute('/')({
  head: () => ({
    links: [
      { rel: 'canonical', href: `${SITE_URL}/` },
      { rel: 'alternate', hrefLang: 'ar-EG', href: `${SITE_URL}/` },
      { rel: 'alternate', hrefLang: 'ar-SA', href: `${SITE_URL}/` },
      { rel: 'alternate', hrefLang: 'ar-AE', href: `${SITE_URL}/` },
      { rel: 'alternate', hrefLang: 'ar', href: `${SITE_URL}/` },
      { rel: 'alternate', hrefLang: 'x-default', href: `${SITE_URL}/` },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: buildHomeJsonLd(),
      },
    ],
  }),
  component: HomePage,
});

const ORDER_WHATSAPP_URL =
  'https://wa.me/?text=' +
  encodeURIComponent('أهلاً منصة فرحتنا! عاوز أطلب تصميم وتنفيذ دعوة رقمية فاخرة لمناسبتي 🎉');

const FEATURES = [
  {
    icon: '✉️',
    title: 'كارت بظرف وختم شمعي',
    desc: 'فوانيس ذهبية وورود متساقطة وظرف تفاعلي باسم كل ضيف يتفتح بنعومة على الموبايل.',
  },
  {
    icon: '🔊',
    title: 'استيكر 3D بالزغروطة',
    desc: 'استيكر عريس وعروسة ثلاثي الأبعاد باسمكم مع زغروطة أصلية أو أغنيتكم الخاصة.',
  },
  {
    icon: '🌐',
    title: 'أسماء عربي أو إنجليزي',
    desc: 'اختار لغة الدعوة ولغة أسماء العروسين بحرية (خط رقعة عربي أو سيريف إنجليزي).',
  },
  {
    icon: '📍',
    title: 'خريطة وعداد وتقويم',
    desc: 'عداد تنازلي حي لليوم المنتظر وتقويم شهري وخريطة Google Maps بضغطة زر.',
  },
  {
    icon: '✅',
    title: 'تأكيد حضور وتهاني',
    desc: 'ضيوفك يأكدوا حضورهم وعدد المرافقين ويكتبولكم أجمل التهاني داخل الدعوة.',
  },
  {
    icon: '📱',
    title: 'حزمة تسليم كاملة',
    desc: 'رابط مباشر + كود QR ملكي + استيكر واتساب + فيديو ستوري 9:16 بالصوت.',
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'اختار التصميم وجرّب اسمك لايف',
    desc: 'تصفح القوالب أو ادخل «جرّب كارتك» وشوف أسماءكم مع الـ 14 لون ملكي على الطبيعة.',
  },
  {
    step: '02',
    title: 'ابعتلنا بياناتك على واتساب',
    desc: 'الأسماء، القاعة، الموعد، الصورة أو الأغنية اللي تحبوها — وإحنا بنتولى التنفيذ بالكامل.',
  },
  {
    step: '03',
    title: 'استلم دعوتك جاهزة للنشر',
    desc: 'بنبعتلك رابط الدعوة + الاستيكر الصوتي + كود QR الفاخر + فيديو الستوري فوراً.',
  },
] as const;

function HomePage() {
  const [qrModal, setQrModal] = useState<{
    tpl: FarhetnaTemplatePreset;
    dataUrl: string;
    url: string;
  } | null>(null);

  const flagshipTemplate =
    FARHETNA_TEMPLATES.find((t) => t.theme.layoutStyle === 'royal-lanterns') ??
    FARHETNA_TEMPLATES[0]!;
  const otherTemplates = FARHETNA_TEMPLATES.filter((t) => t.key !== flagshipTemplate.key);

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
    <div className="space-y-10 pb-4 sm:space-y-16 sm:pb-10">
      {/* Mobile-First Editorial Luxury Hero */}
      <section className="relative overflow-hidden rounded-[26px] border border-gold-500/40 bg-gradient-to-b from-[#5A0E19] via-[#3F0710] to-[#230308] p-5 text-ivory-50 shadow-2xl sm:rounded-[32px] sm:bg-gradient-to-bl sm:p-11">
        {/* Soft Ambient Golden Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-56 w-72 -translate-x-1/2 rounded-full bg-[#E9C372]/16 blur-3xl"
        />

        <div className="relative grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 space-y-4 text-center lg:col-span-7 lg:space-y-5 lg:text-start">
            <span className="inline-flex items-center rounded-full border border-gold-500/45 bg-gold-500/15 px-3.5 py-1 text-[11px] font-extrabold text-[#FFE5A8] sm:px-4 sm:py-1.5 sm:text-xs">
              ✨ منصة فرحتنا — تصميم وتنفيذ حصري حسب الطلب
            </span>

            <h1 className="font-serif text-[27px] font-bold leading-[1.32] sm:text-5xl sm:leading-snug">
              دعوة فرحك الرقمية
              <br />
              <span className="text-[#E9C372]">بتصميم ملكي فخم</span> يبهر ضيوفك
            </h1>

            <p className="mx-auto max-w-xl text-[13px] leading-relaxed text-ivory-100/88 sm:text-base lg:mx-0">
              ننفّذ دعوتك بالكامل خصيصاً لمناسبتك — كارت ملكي بالظرف والختم الشمعي + استيكر واتساب 3D
              بالزغروطة + كود QR فاخر وفيديو ستوري جاهز للإرسال.
            </p>

            {/* Mobile: Full-Width High-Touch Stacked CTAs | Desktop: Inline */}
            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <a
                href={ORDER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white no-underline shadow-lg transition hover:bg-emerald-500 active:scale-[0.98] sm:w-auto sm:text-base"
              >
                اطلب تنفيذ دعوتك عبر واتساب 💬
              </a>

              <Link to="/try" className="w-full no-underline sm:w-auto">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full border-[#E9C372] bg-[#FFF8EB] py-3 text-sm text-[#5A0E19] hover:bg-[#FFEBC6] sm:w-auto"
                >
                  جرّب كارتك بالاسم والألوان ✨
                </Button>
              </Link>
            </div>

            {/* Clean Centered Highlights Strip (All 3 Visible, Zero Edge Clipping) */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 lg:justify-start">
              <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-bold text-[#F6DFB7]">
                ✓ تنفيذ مخصص لكل عروسين
              </span>
              <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-bold text-[#F6DFB7]">
                ✓ استيكر 3D بالزغروطة
              </span>
              <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-bold text-[#F6DFB7]">
                ✓ QR فاخر + فيديو ستوري
              </span>
            </div>
          </div>

          {/* Centered Royal Card Showcase Frame + Tidy Interactive Pills */}
          <div className="flex min-w-0 flex-col items-center lg:col-span-5">
            <div className="relative w-full max-w-[235px] sm:max-w-[295px]">
              <img
                src="/royal-card/showcase-hero-card.webp"
                alt="نموذج كارت دعوة فرحتنا الملكي — فوانيس ذهبية وظرف بختم شمعي ومشغل موسيقى"
                className="w-full rounded-[24px] border-2 border-[#E3BE72]/75 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
              />
            </div>

            {/* Clean Centered 2-Button Interactive Bar (Zero Edge Clipping on Mobile!) */}
            <div className="mt-4 flex w-full max-w-[300px] items-center justify-center gap-2">
              <Link
                to="/s/$slug"
                params={{ slug: 'mahmoud-huda-royal' }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#E3BE72] bg-[#FFFDF8] px-3 py-2 text-[11px] font-extrabold text-[#5A0E19] no-underline shadow-md transition active:scale-95 sm:text-xs"
              >
                <img
                  src="/sound-sticker/static-sticker.webp"
                  alt="استيكر الزغروطة"
                  className="h-5 w-5 object-contain"
                />
                <span>استيكر بالصوت 🔊</span>
              </Link>

              <Link
                to="/i/$slug"
                params={{ slug: 'mahmoud-huda-royal' }}
                className="flex flex-1 items-center justify-center rounded-full border border-[#E3BE72]/60 bg-white/12 px-3 py-2 text-[11px] font-bold text-[#FFF8EB] no-underline backdrop-blur-xs transition hover:bg-white/20 active:scale-95 sm:text-xs"
              >
                افتح النموذج لايف 💌
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Try-It Teaser Card */}
      <section className="rounded-[24px] border border-gold-500/40 bg-gradient-to-l from-ivory-100 via-white to-brand-50 p-5 shadow-xs sm:rounded-3xl sm:p-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-start">
          <div className="max-w-2xl space-y-1.5">
            <StatusBadge tone="brand">معاينة تفاعلية فورية قبل الطلب</StatusBadge>
            <h2 className="font-serif text-xl font-bold text-brand-900 sm:text-3xl">
              شوف شكل الكارت بأسماءكم وألوانكم لايف
            </h2>
            <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">
              اكتب اسم العريس والعروسة والقاعة والتاريخ، وجرّب 14 لوحة ألوان ملكية مخصصة للدعوات فوراً
              قبل ما تطلب التنفيذ!
            </p>
          </div>
          <Link to="/try" className="w-full shrink-0 no-underline sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto">
              جرّب كارتك الآن مجاناً ✨
            </Button>
          </Link>
        </div>
      </section>

      {/* Luxury Templates Showcase Gallery */}
      <section id="templates" className="scroll-mt-16 space-y-5 sm:space-y-6">
        <div className="text-center">
          <StatusBadge tone="brand">معرض أعمالنا ونماذج الدعوات الملكية</StatusBadge>
          <h2 className="mt-2.5 font-serif text-2xl font-bold text-brand-900 sm:text-4xl">
            اختر التصميم اللي يناسب ليلتك
          </h2>
          <p className="mx-auto mt-1.5 max-w-2xl text-xs leading-relaxed text-stone-600 sm:text-sm">
            استعرض نماذجنا الحية وجرّب لغة الأسماء (عربي / إنجليزي)، أو امسح كود QR للمعاينة على
            موبايلك.
          </p>
        </div>

        {/* Flagship Royal Lanterns Spotlight Card */}
        <div className="overflow-hidden rounded-[24px] border-2 border-gold-500/50 bg-white shadow-md">
          <div className="grid items-center md:grid-cols-12">
            <div
              className="relative grid place-items-center px-5 py-6 md:col-span-5"
              style={{
                background: 'radial-gradient(circle at 50% 25%, #66101E, #2B050B)',
              }}
            >
              <span className="absolute top-3 start-3 z-10 rounded-full bg-[#FFE5A8] px-3 py-0.5 text-[10px] font-extrabold text-[#3F0710] shadow-xs">
                👑 {flagshipTemplate.badgeAr}
              </span>
              <img
                src="/royal-card/showcase-hero-card.webp"
                alt={flagshipTemplate.nameAr}
                className="h-56 w-auto rounded-2xl border border-[#E3BE72]/75 object-contain shadow-xl sm:h-64"
              />
            </div>

            <div className="flex flex-col p-5 md:col-span-7 md:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-800">
                  التصميم الأشهر في فرحتنا
                </span>
                <span className="text-[11px] font-semibold text-stone-400" dir="ltr">
                  {flagshipTemplate.nameEn}
                </span>
              </div>
              <h3 className="mt-2 font-serif text-xl font-bold text-brand-900 sm:text-2xl">
                {flagshipTemplate.nameAr}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                {flagshipTemplate.descriptionAr}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {flagshipTemplate.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-ivory-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  to="/demo/$tpl"
                  params={{ tpl: flagshipTemplate.key }}
                  className="flex-1 no-underline sm:flex-none"
                >
                  <Button size="md" className="w-full sm:px-6">
                    معاينة حية 💌
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => void openDemoQr(flagshipTemplate)}
                  title="امسح QR للمعاينة على موبايلك"
                >
                  QR
                </Button>
                <a
                  href={
                    'https://wa.me/?text=' +
                    encodeURIComponent(
                      `أهلاً فرحتنا! عجبني تصميم «${flagshipTemplate.nameAr}» وعاوز أطلب تنفيذه لمناسبتي 🎉`,
                    )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white no-underline transition hover:bg-emerald-800 sm:flex-none"
                >
                  اطلب هذا التصميم 💬
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Swipe Hint for Additional Templates */}
        <div className="flex items-center justify-between pt-1 sm:hidden">
          <span className="text-xs font-extrabold text-brand-900">تصاميم إضافية راقية</span>
          <span className="text-[11px] font-bold text-brand-700">اسحب للتصفح ←</span>
        </div>

        {/* Horizontal Snap Carousel on Mobile | Clean Grid on Tablet & Desktop */}
        <div className="no-scrollbar -mx-3.5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-3.5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {otherTemplates.map((tpl) => {
            const isArched =
              tpl.theme.layoutStyle === 'arched-velvet' ||
              tpl.theme.layoutStyle === 'arched-minimal';
            return (
              <div
                key={tpl.key}
                className="flex w-[80vw] max-w-[300px] shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-brand-800/12 bg-white shadow-xs transition-transform sm:w-auto sm:max-w-none hover:-translate-y-0.5"
              >
                <div
                  className="relative grid h-52 place-items-center overflow-hidden px-4 py-4 sm:h-60"
                  style={{
                    background:
                      tpl.theme.layoutStyle === 'arched-velvet'
                        ? `radial-gradient(circle at 50% 25%, #63161e, ${tpl.theme.bg})`
                        : `radial-gradient(circle at 50% 25%, ${tpl.theme.accent ?? '#511419'}, #1c070a)`,
                  }}
                >
                  <span className="absolute top-2.5 start-2.5 z-10 rounded-full bg-ivory-50/95 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-900 shadow-xs">
                    {tpl.badgeAr}
                  </span>

                  <div
                    className={`w-40 px-3 py-4 text-center shadow-lg sm:w-44 sm:py-5 ${
                      isArched ? 'rounded-t-[68px] rounded-b-xl' : 'rounded-xl'
                    }`}
                    style={{
                      backgroundColor: tpl.theme.surface ?? tpl.theme.bg,
                      color: tpl.theme.accent,
                      border: `1px solid ${tpl.theme.gold ?? '#C89F5C'}66`,
                    }}
                  >
                    <div
                      className="mx-auto mb-1.5 grid h-6 w-6 place-items-center rounded-full text-[9px] font-bold text-ivory-50 sm:h-7 sm:w-7"
                      style={{ backgroundColor: tpl.theme.accent }}
                    >
                      ♥♥
                    </div>
                    <div className="text-[10px] font-bold opacity-75">{tpl.sampleEventAr}</div>
                    <div className="mt-1 font-serif text-base font-bold sm:text-lg">
                      {tpl.sampleGroomAr} &amp; {tpl.sampleBrideAr}
                    </div>
                    <div className="text-[10px] italic opacity-70" dir="ltr">
                      {tpl.sampleGroomEn} &amp; {tpl.sampleBrideEn}
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-sm font-extrabold text-brand-900 sm:text-base">
                    {tpl.nameAr}
                  </h3>
                  <p className="text-[10px] font-semibold text-stone-400 sm:text-[11px]" dir="ltr">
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
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-stone-600">
                    {tpl.descriptionAr}
                  </p>
                  <div className="mt-3.5 flex gap-1.5">
                    <Link to="/demo/$tpl" params={{ tpl: tpl.key }} className="flex-1 no-underline">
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
                    <a
                      href={
                        'https://wa.me/?text=' +
                        encodeURIComponent(
                          `أهلاً فرحتنا! عجبني تصميم «${tpl.nameAr}» وعاوز أطلب تنفيذه لمناسبتي 🎉`,
                        )
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white no-underline hover:bg-emerald-800"
                    >
                      اطلب 💬
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compact 2-Column Mobile Features Grid */}
      <section id="features" className="scroll-mt-16 space-y-5">
        <div className="text-center">
          <StatusBadge tone="brand">مصممة خصيصاً للأفراح الراقية</StatusBadge>
          <h2 className="mt-2.5 font-serif text-2xl font-bold text-brand-900 sm:text-4xl">
            كل تفصيلة ضيوفك هيحبوها
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-brand-800/10 bg-white p-3.5 shadow-xs sm:p-5"
            >
              <div
                className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-ivory-100 text-lg sm:mb-3 sm:h-11 sm:w-11 sm:text-2xl"
                aria-hidden="true"
              >
                {f.icon}
              </div>
              <h3 className="text-[13px] font-extrabold leading-snug text-brand-900 sm:text-base">
                {f.title}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-600 sm:mt-1.5 sm:text-sm">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sleek 3-Step Order Section */}
      <section className="rounded-[26px] border border-brand-800/15 bg-gradient-to-br from-brand-900 to-brand-950 p-5 text-ivory-50 shadow-xl sm:rounded-[32px] sm:p-10">
        <div className="text-center">
          <span className="inline-flex rounded-full border border-gold-500/40 bg-gold-500/15 px-3.5 py-1 text-[11px] font-bold text-[#FFE5A8] sm:text-xs">
            طريقة الطلب والتنفيذ
          </span>
          <h2 className="mt-2.5 font-serif text-2xl font-bold sm:text-4xl">
            استلم دعوتك في 3 خطوات بسيطة
          </h2>
        </div>

        <div className="mt-6 grid gap-3 md:mt-8 md:grid-cols-3 md:gap-4">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-3.5 rounded-2xl border border-gold-500/25 bg-white/6 p-4 backdrop-blur-xs md:block md:p-5"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-500/50 bg-gold-500/15 font-mono text-sm font-black text-[#FFE5A8] md:mb-2.5">
                {item.step}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-ivory-50 sm:text-base">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ivory-100/80">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
          <a
            href={ORDER_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white no-underline shadow-lg transition hover:bg-emerald-500 sm:w-auto sm:px-8 sm:text-base"
          >
            تواصل معنا عبر واتساب لتنفيذ دعوتك 💬
          </a>
          <Link to="/try" className="w-full no-underline sm:w-auto">
            <Button
              variant="secondary"
              size="lg"
              className="w-full border-[#E9C372] bg-[#FFF8EB] text-[#5A0E19] hover:bg-[#FFEBC6] sm:w-auto"
            >
              جرّب كارتك أولاً ✨
            </Button>
          </Link>
        </div>
      </section>

      {/* Arab World Service Coverage & VIP PDF Brochure */}
      <section className="grid gap-4 md:grid-cols-12">
        <div className="rounded-[24px] border border-brand-800/12 bg-white p-5 shadow-xs md:col-span-7 sm:p-6">
          <StatusBadge tone="brand">نخدم مصر وكافة دول الوطن العربي</StatusBadge>
          <h2 className="mt-2.5 font-serif text-xl font-bold text-brand-900 sm:text-2xl">
            دعوات رقمية مصممة لضيوفكم في أي مكان بالعالم
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
            سواء فرحكم في القاهرة أو الإسكندرية أو الرياض أو دبي أو الكويت أو الدوحة أو عمّان —
            دعوتكم بتفتح فوراً على أي موبايل مع خريطة القاعة ودعم كامل للعربية والإنجليزية.
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {ARAB_REGIONS.map((region) => (
              <span
                key={region}
                className="rounded-full border border-gold-500/35 bg-ivory-100 px-3 py-1 text-[11px] font-bold text-brand-900"
              >
                📍 {region}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[24px] border border-gold-500/45 bg-gradient-to-br from-[#FFF8EB] to-[#F3E2C5] p-5 shadow-xs md:col-span-5 sm:p-6">
          <div>
            <span className="inline-flex rounded-full bg-brand-800 px-3 py-0.5 text-[10px] font-extrabold text-[#FFE5A8]">
              📄 كتالوج PDF مجاني للعروسين
            </span>
            <h3 className="mt-2.5 font-serif text-xl font-bold text-brand-900">
              دليل أقوى 5 إضافات ملكية لليلة فرحك
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
              تصفّح أو شارك ملف الـ PDF مع شريك حياتك: باركود دخول القاعة، ألبوم صور الضيوف والتهنئة
              الصوتية، دعوات باسم كل ضيف، هدية العروسين، وبوابة المتابعة الخاصة.
            </p>
          </div>
          <a
            href="/brochure/farhetna-vip-features.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-800 px-5 py-2.5 text-xs font-extrabold text-[#FFE5A8] no-underline shadow-sm transition hover:bg-brand-900"
          >
            فتح وتحميل الدليل (PDF) 📥
          </a>
        </div>
      </section>

      {/* SEO & User FAQ Section (Synced with FAQPage JSON-LD) */}
      <section id="faq" className="scroll-mt-16 space-y-4 sm:space-y-5">
        <div className="text-center">
          <StatusBadge tone="brand">الأسئلة الشائعة</StatusBadge>
          <h2 className="mt-2.5 font-serif text-2xl font-bold text-brand-900 sm:text-3xl">
            كل ما تريد معرفته عن دعوات فرحتنا
          </h2>
        </div>

        <div className="mx-auto max-w-3xl space-y-2.5">
          {SEO_FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-brand-800/12 bg-white px-4 py-3.5 shadow-xs open:border-gold-500/60 open:bg-ivory-50/70 sm:px-5 sm:py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-brand-900">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-base text-gold-600 transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                {faq.answer}
              </p>
            </details>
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
                className="flex-1 no-underline"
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
