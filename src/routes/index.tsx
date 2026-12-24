import { useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, StatusBadge } from '@/components/ui';
import { FARHETNA_TEMPLATES, type FarhetnaTemplatePreset } from '@/modules/invitations/presets';
import { generateQrDataUrl } from '@/modules/sharing';

export const Route = createFileRoute('/')({
  component: HomePage,
});

const ORDER_WHATSAPP_URL =
  'https://wa.me/?text=' +
  encodeURIComponent('أهلاً منصة فرحتنا! عاوز أطلب تصميم وتنفيذ دعوة رقمية فاخرة لمناسبتي 🎉');

const FEATURES = [
  {
    icon: '✉️',
    title: 'كارت ملكي بظرف وختم شمعي',
    desc: 'فوانيس ذهبية، ورود متساقطة، وظرف تفاعلي باسم كل ضيف يتفتح بحركة ناعمة على الموبايل.',
  },
  {
    icon: '🔊',
    title: 'استيكر واتساب 3D بالزغروطة والصوت',
    desc: 'استيكر عريس وعروسة ثلاثي الأبعاد باسمكم + صفحة مفاجأة بالزغروطة أو أغنيتكم الخاصة.',
  },
  {
    icon: '🌐',
    title: 'أسماء عربي أو إنجليزي باختيارك',
    desc: 'اختر لغة الدعوة ولغة أسماء العروسين بشكل مستقل (عربي خط رقعة أو إنجليزي سيريف فاخر).',
  },
  {
    icon: '📍',
    title: 'خريطة Google Maps وتقويم وعداد لحظي',
    desc: 'عداد تنازلي حي لليوم المنتظر، تقويم شهري بقلب على يوم الفرح، وخريطة القاعة بضغطة زر.',
  },
  {
    icon: '✅',
    title: 'تأكيد الحضور (RSVP) ودفتر التهاني',
    desc: 'ضيوفك يأكدوا حضورهم وعدد المرافقين ويكتبولكم أجمل التهاني والذكريات داخل الدعوة.',
  },
  {
    icon: '📱',
    title: 'حزمة تسليم كاملة جاهزة للإرسال',
    desc: 'بنجهزلك الرابط المباشر + كود QR ملكي + استيكر الواتساب + فيديو ستوري 9:16 بالصوت.',
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'اختار التصميم وجرّب اسمك لايف',
    desc: 'تصفح معرض القوالب أو ادخل صفحة «جرّب كارتك لايف» وشوف أسماءكم والألوان على الطبيعة.',
  },
  {
    step: '02',
    title: 'ابعتلنا بيانات مناسبتك على واتساب',
    desc: 'الأسماء، القاعة، الموعد، الصورة أو الأغنية اللي تحبوها — وإحنا بنتولى التصميم والتنفيذ بالكامل.',
  },
  {
    step: '03',
    title: 'استلم دعوتك وحزمة المشاركة جاهزة',
    desc: 'بنبعتلك رابط الدعوة + الاستيكر الصوتي + كود QR الفاخر + فيديو الستوري جاهزين للنشر فوراً.',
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
    <div className="space-y-16 pb-10">
      {/* Hero Section featuring the exact Royal Invitation Card Showcase */}
      <section className="relative overflow-hidden rounded-[32px] border border-gold-500/35 bg-gradient-to-bl from-[#5A0E19] via-[#420811] to-[#260409] p-7 text-ivory-50 shadow-2xl sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-gold-500/45 bg-gold-500/15 px-4 py-1.5 text-xs font-extrabold text-[#FFE5A8]">
              ✨ منصة فرحتنا — تصميم وتنفيذ حصري حسب الطلب
            </span>

            <h1 className="font-serif text-3xl font-bold leading-snug sm:text-5xl">
              دعوة فرحك الرقمية
              <br />
              <span className="text-[#E9C372]">بتصميم ملكي فخم</span> يبهر كل ضيوفك
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-ivory-100/88 sm:text-base">
              ننفّذ دعوتك بالكامل خصيصاً لمناسبتك — كارت ملكي بالظرف والختم الشمعي والبتلات المتساقطة
              + استيكر واتساب 3D بالزغروطة والصوت + كود QR فاخر وفيديو ستوري جاهز للإرسال.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={ORDER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white no-underline shadow-lg transition hover:bg-emerald-500 sm:text-base"
              >
                اطلب تنفيذ دعوتك عبر واتساب 💬
              </a>

              <Link to="/try">
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-[#E9C372] bg-[#FFF8EB] text-[#5A0E19] hover:bg-[#FFEBC6]"
                >
                  جرّب كارتك بالاسم والألوان ✨
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs font-bold text-[#F6DFB7]">
              <span>✓ تنفيذ خاص ومخصص لكل عريس وعروسة</span>
              <span>✓ استيكر 3D بالزغروطة أو أغنيتك الخاصة</span>
              <span>✓ كود QR فاخر + فيديو ستوري</span>
            </div>
          </div>

          {/* Exact Royal Card Showcase Image */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative w-full max-w-[300px]">
              <img
                src="/royal-card/showcase-hero-card.webp"
                alt="نموذج كارت دعوة فرحتنا الملكي — فوانيس ذهبية وظرف بختم شمعي ومشغل موسيقى"
                className="w-full rounded-[28px] border-2 border-[#E3BE72]/70 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
              />
              {/* Floating 3D Sound Sticker Preview Badge */}
              <Link
                to="/s/$slug"
                params={{ slug: 'mahmoud-huda-royal' }}
                className="absolute -bottom-4 -start-4 flex items-center gap-2 rounded-full border-2 border-[#E3BE72] bg-[#FFFDF8] px-3.5 py-2 text-xs font-extrabold text-[#5A0E19] no-underline shadow-xl transition hover:scale-105"
              >
                <img
                  src="/sound-sticker/static-sticker.webp"
                  alt="استيكر الزغروطة"
                  className="h-9 w-9 object-contain"
                />
                <span>جرّب الاستيكر بالصوت 🔊</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <Link
                to="/i/$slug"
                params={{ slug: 'mahmoud-huda-royal' }}
                className="rounded-full border border-[#E3BE72]/60 bg-white/10 px-4 py-1.5 text-xs font-bold text-[#FFF8EB] no-underline backdrop-blur-xs transition hover:bg-white/20"
              >
                افتح هذا النموذج لايف 💌
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Try-It Teaser Banner */}
      <section className="rounded-3xl border border-gold-500/35 bg-gradient-to-l from-ivory-100 via-white to-brand-50 p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <StatusBadge tone="brand">معاينة تفاعلية فورية قبل الطلب</StatusBadge>
            <h2 className="font-serif text-2xl font-bold text-brand-900 sm:text-3xl">
              عاوز تشوف شكل الكارت بأسماءكم وألوانكم قبل ما تطلب؟
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              ادخل على صفحة التجربة، اكتب اسم العريس والعروسة والقاعة والتاريخ، وجرّب الألوان الملكية
              المختلفة لايف — ولما يعجبك التصميم ابعتلنا بضغطة زر ننفّذهولك بالكامل!
            </p>
          </div>
          <Link to="/try">
            <Button size="lg">جرّب كارتك الآن مجاناً ✨</Button>
          </Link>
        </div>
      </section>

      {/* Luxury Templates Showcase Gallery */}
      <section id="templates" className="space-y-6">
        <div className="text-center">
          <StatusBadge tone="brand">معرض أعمالنا ونماذج الدعوات الملكية</StatusBadge>
          <h2 className="mt-3 font-serif text-3xl font-bold text-brand-900 sm:text-4xl">
            اختر التصميم اللي يناسب ليلتك
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-stone-600">
            استعرض نماذجنا الحية وجرّب تبديل لغة الأسماء (عربي / إنجليزي)، أو امسح كود QR لمعاينة
            النموذج على موبايلك قبل التواصل معنا للتنفيذ.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FARHETNA_TEMPLATES.map((tpl) => {
            const isRoyal = tpl.theme.layoutStyle === 'royal-lanterns';
            const isArched =
              tpl.theme.layoutStyle === 'arched-velvet' ||
              tpl.theme.layoutStyle === 'arched-minimal';
            return (
              <div
                key={tpl.key}
                className="flex flex-col overflow-hidden rounded-2xl border border-brand-800/12 bg-white shadow-xs transition-transform hover:-translate-y-0.5"
              >
                <div
                  className="relative grid h-64 place-items-center overflow-hidden px-4 py-5"
                  style={{
                    background: isRoyal
                      ? 'radial-gradient(circle at 50% 25%, #66101E, #2B050B)'
                      : tpl.theme.layoutStyle === 'arched-velvet'
                        ? `radial-gradient(circle at 50% 25%, #63161e, ${tpl.theme.bg})`
                        : `radial-gradient(circle at 50% 25%, ${tpl.theme.accent ?? '#511419'}, #1c070a)`,
                  }}
                >
                  <span className="absolute top-2.5 start-2.5 z-10 rounded-full bg-ivory-50/95 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-900 shadow-xs">
                    {tpl.badgeAr}
                  </span>

                  {isRoyal ? (
                    <img
                      src="/royal-card/showcase-hero-card.webp"
                      alt={tpl.nameAr}
                      className="h-56 w-auto rounded-2xl border border-[#E3BE72]/70 object-contain shadow-xl"
                    />
                  ) : (
                    <div
                      className={`w-44 px-3.5 py-5 text-center shadow-lg ${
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
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-base font-extrabold text-brand-900">{tpl.nameAr}</h3>
                  <p className="text-[11px] font-semibold text-stone-400" dir="ltr">
                    {tpl.nameEn}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {tpl.tags.slice(0, 4).map((tag) => (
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

      {/* Features Section */}
      <section id="features" className="space-y-6">
        <div className="text-center">
          <StatusBadge tone="brand">مصممة خصيصاً للأفراح والمناسبات الراقية</StatusBadge>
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

      {/* How to Order Section (Replaces Pricing completely — pure Done-For-You showcase!) */}
      <section className="rounded-[32px] border border-brand-800/15 bg-gradient-to-br from-brand-900 to-brand-950 p-7 text-ivory-50 shadow-xl sm:p-10">
        <div className="text-center">
          <span className="inline-flex rounded-full border border-gold-500/40 bg-gold-500/15 px-3.5 py-1 text-xs font-bold text-[#FFE5A8]">
            طريقة الطلب والتنفيذ
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
            إزاي تستلم دعوتك في 3 خطوات بسيطة؟
          </h2>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-gold-500/25 bg-white/6 p-5 backdrop-blur-xs"
            >
              <div className="font-mono text-2xl font-black text-gold-500">{item.step}</div>
              <h3 className="mt-2 text-base font-extrabold text-ivory-50">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ivory-100/80">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={ORDER_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-8 py-3.5 text-base font-extrabold text-white no-underline shadow-lg transition hover:bg-emerald-500"
          >
            تواصل معنا الآن عبر واتساب لتنفيذ دعوتك 💬
          </a>
          <Link to="/try">
            <Button
              variant="secondary"
              size="lg"
              className="border-[#E9C372] bg-[#FFF8EB] text-[#5A0E19] hover:bg-[#FFEBC6]"
            >
              جرّب كارتك أولاً ✨
            </Button>
          </Link>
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
