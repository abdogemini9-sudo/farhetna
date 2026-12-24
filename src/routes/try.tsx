import { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Card, StatusBadge } from '@/components/ui';

export const Route = createFileRoute('/try')({
  component: TryCardPreviewPage,
});

interface ColorThemeOption {
  id: string;
  nameAr: string;
  tagAr: string;
  outerBg: string;
  cardTop: string;
  cardBottom: string;
  envelopeFold: string;
  accent: string;
  accentDark: string;
  gold: string;
  text: string;
}

const COLOR_THEMES: readonly ColorThemeOption[] = [
  {
    id: 'royal-burgundy',
    nameAr: 'العنابي الملكي',
    tagAr: 'زفاف ملكي',
    outerBg: 'radial-gradient(circle at 50% 15%, #5C111E 0%, #34070E 65%, #1E0308 100%)',
    cardTop: '#FAF0E0',
    cardBottom: '#F3D8B4',
    envelopeFold: '#E9CBA5',
    accent: '#5A0E19',
    accentDark: '#3F0710',
    gold: '#D4AF62',
    text: '#4A1219',
  },
  {
    id: 'champagne-pearl',
    nameAr: 'اللؤلؤ الشامبين',
    tagAr: 'ناعم وراقي',
    outerBg: 'radial-gradient(circle at 50% 15%, #8F6F38 0%, #5B431E 65%, #34240D 100%)',
    cardTop: '#FFFDF8',
    cardBottom: '#F5E8D0',
    envelopeFold: '#E8D5B4',
    accent: '#7D5D27',
    accentDark: '#553D16',
    gold: '#D8B772',
    text: '#4A3818',
  },
  {
    id: 'emerald-gold',
    nameAr: 'الزمردي والذهبي',
    tagAr: 'كتب كتاب',
    outerBg: 'radial-gradient(circle at 50% 15%, #134B3A 0%, #0A2C22 65%, #051812 100%)',
    cardTop: '#FBF8F0',
    cardBottom: '#EFE5D1',
    envelopeFold: '#E2D4B7',
    accent: '#0E3B2E',
    accentDark: '#08241B',
    gold: '#CFA656',
    text: '#123328',
  },
  {
    id: 'royal-navy',
    nameAr: 'الكحلي الملكي',
    tagAr: 'كلاسيك',
    outerBg: 'radial-gradient(circle at 50% 15%, #16305E 0%, #0C1B38 65%, #060E1F 100%)',
    cardTop: '#F7F9FD',
    cardBottom: '#E6EDF8',
    envelopeFold: '#D6E1F2',
    accent: '#122A54',
    accentDark: '#0A1935',
    gold: '#CFA95E',
    text: '#162845',
  },
  {
    id: 'blush-rose',
    nameAr: 'الوردي الرومانسي',
    tagAr: 'خطوبة',
    outerBg: 'radial-gradient(circle at 50% 15%, #842944 0%, #521427 65%, #2D0914 100%)',
    cardTop: '#FFF7F9',
    cardBottom: '#F8E3E9',
    envelopeFold: '#EED0D9',
    accent: '#7A203B',
    accentDark: '#4D1123',
    gold: '#D9A18E',
    text: '#5A1B2E',
  },
  {
    id: 'sage-olive',
    nameAr: 'الزيتوني الفاخر',
    tagAr: 'حدائق ونهاري',
    outerBg: 'radial-gradient(circle at 50% 15%, #465E40 0%, #2B3B27 65%, #172115 100%)',
    cardTop: '#FAFBF6',
    cardBottom: '#ECEFE2',
    envelopeFold: '#DCE2CE',
    accent: '#394E34',
    accentDark: '#233120',
    gold: '#C9AE6E',
    text: '#2B3A27',
  },
  {
    id: 'royal-plum',
    nameAr: 'البنفسجي الملكي',
    tagAr: 'سهرة فاخرة',
    outerBg: 'radial-gradient(circle at 50% 15%, #5E1D60 0%, #3A0E3C 65%, #200621 100%)',
    cardTop: '#FCF7FD',
    cardBottom: '#EFE0F2',
    envelopeFold: '#E2CBE6',
    accent: '#4C164E',
    accentDark: '#300B32',
    gold: '#D4AF62',
    text: '#3F1441',
  },
  {
    id: 'dreamy-lavender',
    nameAr: 'اللافندر والفضي',
    tagAr: 'خطوبة ناعمة',
    outerBg: 'radial-gradient(circle at 50% 15%, #6A528C 0%, #42305C 65%, #241936 100%)',
    cardTop: '#FBF9FE',
    cardBottom: '#EDE6F7',
    envelopeFold: '#DFD4F0',
    accent: '#563F75',
    accentDark: '#38274F',
    gold: '#C4B3D9',
    text: '#3E2D56',
  },
  {
    id: 'tiffany-pearl',
    nameAr: 'التيفاني واللؤلؤ',
    tagAr: 'عصري مميز',
    outerBg: 'radial-gradient(circle at 50% 15%, #196B6F 0%, #0E4245 65%, #072628 100%)',
    cardTop: '#F5FBFB',
    cardBottom: '#E0F0F0',
    envelopeFold: '#CBE4E4',
    accent: '#13575A',
    accentDark: '#0B3739',
    gold: '#C8A86B',
    text: '#104144',
  },
  {
    id: 'dusty-blue',
    nameAr: 'السماوي والفضي',
    tagAr: 'شيك وهادئ',
    outerBg: 'radial-gradient(circle at 50% 15%, #37618A 0%, #203D59 65%, #112233 100%)',
    cardTop: '#F8FBFE',
    cardBottom: '#E4EEF7',
    envelopeFold: '#D1E2F0',
    accent: '#2A4E70',
    accentDark: '#1A344D',
    gold: '#B5C7DC',
    text: '#1F3A54',
  },
  {
    id: 'ruby-velvet',
    nameAr: 'الياقوتي والذهب',
    tagAr: 'فخامة بارزة',
    outerBg: 'radial-gradient(circle at 50% 15%, #9B122A 0%, #630818 65%, #38030C 100%)',
    cardTop: '#FFF7F8',
    cardBottom: '#F8DFE3',
    envelopeFold: '#EFCAD0',
    accent: '#860E23',
    accentDark: '#570715',
    gold: '#E2BC6B',
    text: '#5E0C1A',
  },
  {
    id: 'warm-mocha',
    nameAr: 'الكشمير والموكا',
    tagAr: 'دافئ وفخم',
    outerBg: 'radial-gradient(circle at 50% 15%, #5B3824 0%, #372013 65%, #1E1008 100%)',
    cardTop: '#FCF7F0',
    cardBottom: '#EFE1CF',
    envelopeFold: '#E2CEB5',
    accent: '#4E2D1B',
    accentDark: '#311A0E',
    gold: '#CE9F58',
    text: '#422515',
  },
  {
    id: 'porcelain-gold',
    nameAr: 'العاجي البورسلين',
    tagAr: 'فندقي راقٍ',
    outerBg: 'radial-gradient(circle at 50% 15%, #75592B 0%, #4A3719 65%, #2B1F0C 100%)',
    cardTop: '#FFFDF7',
    cardBottom: '#F7EFE0',
    envelopeFold: '#EDE0C8',
    accent: '#6C501E',
    accentDark: '#473311',
    gold: '#C99D44',
    text: '#463414',
  },
  {
    id: 'obsidian-gold',
    nameAr: 'الأسود الملكي',
    tagAr: 'VIP فاخر',
    outerBg: 'radial-gradient(circle at 50% 15%, #2B262B 0%, #161316 65%, #090809 100%)',
    cardTop: '#FDF9F2',
    cardBottom: '#F2E7D5',
    envelopeFold: '#E5D6BE',
    accent: '#1E1A1E',
    accentDark: '#0E0C0E',
    gold: '#D8B15E',
    text: '#231D20',
  },
] as const;

const WAVE_BARS = [28, 45, 72, 52, 92, 64, 100, 74, 86, 56, 78, 42, 60, 34];

function TryCardPreviewPage() {
  const [namesLang, setNamesLang] = useState<'ar' | 'en'>('ar');
  const [groomName, setGroomName] = useState('أحمد');
  const [brideName, setBrideName] = useState('منى');
  const [venueName, setVenueName] = useState('قاعة النيل الكبرى');
  const [venueCity, setVenueCity] = useState('كورنيش النيل، القاهرة');
  const [eventDate, setEventDate] = useState('الجمعة، ٢٩ يناير ٢٠٢٧');
  const [eventTime, setEventTime] = useState('الساعة ٧:٠٠ م');
  const [dressCode, setDressCode] = useState('برجاء الالتزام بأناقة الحضور');
  const [themeId, setThemeId] = useState<string>(COLOR_THEMES[0]!.id);
  const [privacyLocked, setPrivacyLocked] = useState(false);

  const theme = COLOR_THEMES.find((t) => t.id === themeId) ?? COLOR_THEMES[0]!;
  const isEnNames = namesLang === 'en';
  const displayGroom = groomName.trim() || (isEnNames ? 'Mahmoud' : 'أحمد');
  const displayBride = brideName.trim() || (isEnNames ? 'Huda' : 'منى');

  // Active Anti-Screenshot, Anti-Save, Anti-Print & Focus-Switch Deterrence
  useEffect(() => {
    const lockPreview = () => {
      setPrivacyLocked(true);
    };

    const handleVisibility = () => {
      if (document.hidden) lockPreview();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isModifier = e.ctrlKey || e.metaKey;
      const isBlockedShortcut =
        e.key === 'PrintScreen' ||
        e.key === 'F12' ||
        (isModifier && (key === 's' || key === 'p' || key === 'u')) ||
        (isModifier &&
          e.shiftKey &&
          (key === 's' || key === 'i' || key === '3' || key === '4' || key === '5'));

      if (isBlockedShortcut) {
        e.preventDefault();
        e.stopPropagation();
        lockPreview();
        if (e.key === 'PrintScreen') {
          void navigator.clipboard?.writeText('معاينة محمية — منصة فرحتنا');
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen') {
        lockPreview();
        void navigator.clipboard?.writeText('معاينة محمية — منصة فرحتنا');
      }
    };

    window.addEventListener('blur', lockPreview);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);

    return () => {
      window.removeEventListener('blur', lockPreview);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
    };
  }, []);

  const orderWhatsAppHref =
    'https://wa.me/?text=' +
    encodeURIComponent(
      `أهلاً منصة فرحتنا! جرّبت شكل كارت الدعوة لايف وعجبني جداً وعاوز أطلب تنفيذه:\n` +
        `• الأسماء: ${displayGroom} ♥ ${displayBride}\n` +
        `• القاعة: ${venueName || 'غير محدد'} (${venueCity || ''})\n` +
        `• الموعد: ${eventDate || 'غير محدد'} — ${eventTime || ''}\n` +
        `• لوحة الألوان المختارة: ${theme.nameAr}\n` +
        `محتاج النسخة الأصلية الكاملة + الاستيكر الصوتي + كود QR 💌`,
    );

  return (
    <div className="space-y-8 pb-10">
      <header className="text-center">
        <StatusBadge tone="brand">معاينة تفاعلية محمية — بدون تحميل أو حفظ</StatusBadge>
        <h1 className="mt-3 font-serif text-3xl font-bold text-brand-900 sm:text-4xl">
          جرّب شكل كارت دعوتك بأسماءكم وألوانكم لايف ✨
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-stone-600">
          اكتب الأسماء وبيانات بسيطة لمناسبتك واختار لوحة الألوان اللي تحبها وشوف شكل الكارت فوراً.
          للحصول على النسخة الأصلية الكاملة بالظرف التفاعلي والاستيكر الصوتي بدون علامة مائية، اضغط
          على زر الطلب عبر واتساب.
        </p>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Right Column (RTL first): Simple Customizer Inputs & Color Swatches */}
        <Card
          title="1. اكتب بياناتك واختار الألوان"
          subtitle="معاينة فورية فقط — التنفيذ الكامل يتم عن طريق فريق فرحتنا."
          className="lg:col-span-5"
        >
          <div className="space-y-4">
            {/* Couple Names Language Toggle */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">
                لغة كتابة أسماء العروسين
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-ivory-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setNamesLang('ar');
                    if (groomName === 'Mahmoud') setGroomName('أحمد');
                    if (brideName === 'Huda') setBrideName('منى');
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    namesLang === 'ar'
                      ? 'bg-brand-800 text-ivory-50 shadow-xs'
                      : 'text-stone-700 hover:bg-white/70'
                  }`}
                >
                  عربي (أحمد ♥ منى)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNamesLang('en');
                    if (groomName === 'أحمد') setGroomName('Mahmoud');
                    if (brideName === 'منى') setBrideName('Huda');
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    namesLang === 'en'
                      ? 'bg-brand-800 text-ivory-50 shadow-xs'
                      : 'text-stone-700 hover:bg-white/70'
                  }`}
                >
                  English (Mahmoud ♥ Huda)
                </button>
              </div>
            </div>

            {/* Couple Names */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">اسم العريس</label>
                <input
                  type="text"
                  maxLength={32}
                  dir={isEnNames ? 'ltr' : 'rtl'}
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                  placeholder={isEnNames ? 'Mahmoud' : 'أحمد'}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">اسم العروس</label>
                <input
                  type="text"
                  maxLength={32}
                  dir={isEnNames ? 'ltr' : 'rtl'}
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                  placeholder={isEnNames ? 'Huda' : 'منى'}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm"
                />
              </div>
            </div>

            {/* Venue & City */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">اسم القاعة</label>
                <input
                  type="text"
                  maxLength={45}
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="قاعة النيل الكبرى"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  المنطقة / المدينة
                </label>
                <input
                  type="text"
                  maxLength={45}
                  value={venueCity}
                  onChange={(e) => setVenueCity(e.target.value)}
                  placeholder="كورنيش النيل، القاهرة"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm"
                />
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">تاريخ الحفل</label>
                <input
                  type="text"
                  maxLength={40}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="الجمعة، ٢٩ يناير ٢٠٢٧"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">الساعة</label>
                <input
                  type="text"
                  maxLength={30}
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  placeholder="الساعة ٧:٠٠ م"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm"
                />
              </div>
            </div>

            {/* Dress Code */}
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">ملاحظة الحضور</label>
              <input
                type="text"
                maxLength={55}
                value={dressCode}
                onChange={(e) => setDressCode(e.target.value)}
                placeholder="برجاء الالتزام بأناقة الحضور"
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm"
              />
            </div>

            {/* Luxury Wedding Color Palette Picker (14 Curated Palettes) */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-extrabold text-brand-900">
                  🎨 اختر لوحة ألوان الكارت ({COLOR_THEMES.length} لوناً مخصصاً للدعوات):
                </label>
                <span className="text-[11px] font-bold text-stone-500">{theme.tagAr}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_THEMES.map((opt) => {
                  const selected = opt.id === theme.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setThemeId(opt.id);
                        setPrivacyLocked(false);
                      }}
                      className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-start transition ${
                        selected
                          ? 'border-brand-800 bg-brand-50 text-brand-900 ring-2 ring-gold-500/65 shadow-xs'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                      }`}
                    >
                      <span
                        className="relative h-6 w-6 shrink-0 rounded-full shadow-xs"
                        style={{
                          background: `linear-gradient(135deg, ${opt.accent} 58%, ${opt.gold} 58%)`,
                          border: `2px solid ${opt.cardBottom}`,
                        }}
                      />
                      <span className="min-w-0 leading-tight">
                        <span className="block truncate text-xs font-extrabold">{opt.nameAr}</span>
                        <span className="block truncate text-[10px] font-semibold text-stone-500">
                          {opt.tagAr}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Direct WhatsApp Order CTA */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-center">
              <p className="mb-2.5 text-xs font-bold text-emerald-950">
                عجبك شكل كارتك؟ ابعتلنا دلوقتي ننفّذهولك كامل (بدون علامة مائية + استيكر الزغروطة +
                خريطة القاعة + QR)!
              </p>
              <a
                href={orderWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white no-underline shadow-md transition hover:bg-emerald-800"
              >
                اطلب تنفيذ هذا التصميم عبر واتساب 💬
              </a>
            </div>
          </div>
        </Card>

        {/* Left Column: Strictly Protected Live Preview Card (No Download, Watermarked, Shielded) */}
        <div className="lg:col-span-7">
          <div
            className="protected-card-shield relative overflow-hidden rounded-[32px] p-5 shadow-2xl sm:p-8"
            style={{ background: theme.outerBg }}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            onCopy={(e) => e.preventDefault()}
            onCut={(e) => e.preventDefault()}
          >
            {/* Top Protected Badge */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#FFE5A8]">
              <span>🔒 وضع المعاينة المحمية فقط</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-0.5 text-[11px]">
                اللون: {theme.nameAr}
              </span>
            </div>

            {/* The Live Card matching the exact Royal Card design */}
            <div className="relative mx-auto max-w-[400px]">
              <div
                className={`relative w-full overflow-hidden rounded-[26px] border-[3px] text-center shadow-[0_24px_60px_rgba(0,0,0,0.5)] transition duration-300 ${
                  privacyLocked ? 'scale-[0.98] blur-xl brightness-50' : ''
                }`}
                style={{
                  borderColor: theme.gold,
                  background: `linear-gradient(180deg, ${theme.cardTop} 0%, ${theme.cardBottom} 100%)`,
                  color: theme.text,
                }}
              >
                {/* Inner Thin Gold Frame */}
                <div
                  className="pointer-events-none absolute inset-2 z-20 rounded-[20px] border"
                  style={{ borderColor: `${theme.gold}90` }}
                />

                {/* Top Glowing Lanterns & Arab Couple Artwork */}
                <div
                  className="relative w-full overflow-hidden"
                  style={{ backgroundColor: theme.accentDark }}
                >
                  <img
                    src="/royal-card/hero-lanterns-couple.webp"
                    alt="معاينة كارت فرحتنا"
                    draggable={false}
                    className="pointer-events-none block h-auto w-full select-none object-cover"
                  />
                  {/* Color-tint harmony glaze when visitor picks non-burgundy theme */}
                  {theme.id !== 'royal-burgundy' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 mix-blend-color opacity-45"
                      style={{ backgroundColor: theme.accent }}
                    />
                  )}
                </div>

                {/* V-Fold Envelope + Double-Heart Wax Seal */}
                <div className="relative z-10 -mt-6">
                  <svg
                    viewBox="0 0 440 68"
                    className="pointer-events-none block w-full"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <polygon points="0,0 220,52 0,68" fill={theme.envelopeFold} />
                    <polygon points="440,0 220,52 440,68" fill={theme.envelopeFold} />
                    <polygon points="0,68 220,36 440,68" fill={theme.cardTop} />
                    <polyline
                      points="0,2 220,52 440,2"
                      fill="none"
                      stroke={theme.gold}
                      strokeWidth="2.4"
                    />
                  </svg>

                  <div
                    className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full border-2 px-3 py-2 text-[#FFE4A3] shadow-md"
                    style={{
                      borderColor: theme.gold,
                      background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentDark})`,
                    }}
                  >
                    <span className="block text-sm leading-none">♥♥</span>
                  </div>
                </div>

                {/* Live Personalized Card Body */}
                <div className="relative z-10 px-4 pb-6 pt-3">
                  <h2
                    className={`text-3xl font-extrabold sm:text-4xl ${isEnNames ? 'italic' : ''}`}
                    style={{
                      color: theme.accent,
                      fontFamily: isEnNames
                        ? "'Cormorant Garamond', Georgia, serif"
                        : "'Aref Ruqaa', 'Amiri', serif",
                    }}
                    dir={isEnNames ? 'ltr' : 'rtl'}
                  >
                    {displayGroom} <span className="text-xl text-rose-700">♥</span> {displayBride}
                  </h2>

                  <p className="mt-1 text-xs font-bold opacity-90">
                    يشرفان بدعوتكم لحضور حفل زفافهما
                  </p>

                  {/* Gold Flourish */}
                  <div className="mx-auto my-2.5 flex items-center justify-center gap-2">
                    <span
                      className="h-[1px] w-14"
                      style={{ background: `linear-gradient(to left, ${theme.gold}, transparent)` }}
                    />
                    <span style={{ color: theme.gold }} className="text-xs">
                      ✦
                    </span>
                    <span
                      className="h-[1px] w-14"
                      style={{
                        background: `linear-gradient(to right, ${theme.gold}, transparent)`,
                      }}
                    />
                  </div>

                  {/* 3-Column Details Strip */}
                  <div
                    className="grid grid-cols-3 items-start divide-x divide-x-reverse py-1 text-[10px] font-bold sm:text-[11px]"
                    style={{ borderColor: `${theme.gold}80` }}
                  >
                    <div className="px-1">
                      <div className="mb-0.5 text-sm">📍</div>
                      <div className="font-extrabold" style={{ color: theme.accent }}>
                        {venueName || 'قاعة الحفل'}
                      </div>
                      <div className="mt-0.5 text-[9px] opacity-80">{venueCity}</div>
                    </div>

                    <div className="px-1">
                      <div className="mb-0.5 text-sm">📅</div>
                      <div className="font-extrabold" style={{ color: theme.accent }}>
                        {eventDate || 'موعد الحفل'}
                      </div>
                      <div className="mt-0.5 text-[9px] opacity-80">{eventTime}</div>
                    </div>

                    <div className="px-1">
                      <div className="mb-0.5 text-sm">🤵</div>
                      <div className="leading-snug" style={{ color: theme.accent }}>
                        {dressCode || 'برجاء الالتزام بأناقة الحضور'}
                      </div>
                    </div>
                  </div>

                  {/* Preview Countdown Ribbon */}
                  <div
                    className="mx-auto mt-3.5 max-w-[300px] rounded-full border-2 px-4 py-2 text-[#FFF8EB] shadow-md"
                    style={{
                      borderColor: theme.gold,
                      background: `linear-gradient(180deg, ${theme.accent}, ${theme.accentDark})`,
                    }}
                  >
                    <div className="text-[10px] font-bold text-[#F3D79B]">متبقي على الحفل ⏳</div>
                    <div className="mt-0.5 flex items-center justify-center gap-2.5 text-[11px] font-extrabold">
                      <span>36 يوم</span>
                      <span>4 ساعة</span>
                      <span>52 دقيقة</span>
                      <span>18 ثانية</span>
                    </div>
                  </div>

                  {/* Preview-only Non-Exportable CTA visual */}
                  <div
                    className="mx-auto mt-3 inline-flex min-w-[200px] items-center justify-center gap-2 rounded-full border-2 px-6 py-2 text-sm font-extrabold text-[#FFF8EB] shadow-md"
                    style={{
                      borderColor: theme.gold,
                      background: `linear-gradient(180deg, ${theme.accent}, ${theme.accentDark})`,
                    }}
                  >
                    <span>✉️</span>
                    <span>افتح الدعوة</span>
                  </div>

                  {/* Preview-only Music Waveform Visual */}
                  <div
                    className="mx-auto mt-3 inline-flex items-center gap-2.5 rounded-full border bg-[#FFFDF8]/95 px-3.5 py-1.5 text-[11px] font-extrabold shadow-xs"
                    style={{ borderColor: theme.gold, color: theme.accent }}
                  >
                    <span
                      className="grid h-6 w-6 place-items-center rounded-full text-xs text-[#3F0E13]"
                      style={{ backgroundColor: theme.gold }}
                    >
                      🎵
                    </span>
                    <span>استمع للموسيقى</span>
                    <span className="flex h-4 items-center gap-[2px]" dir="ltr">
                      {WAVE_BARS.map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${h}%`, backgroundColor: theme.accent }}
                          className="w-[2px] rounded-full opacity-75"
                        />
                      ))}
                    </span>
                  </div>

                  <p className="mt-3 text-[11px] font-extrabold" style={{ color: theme.accent }}>
                    وجودكم .. سر سعادتنا ♥
                  </p>
                </div>

                {/* Dense Repeating Anti-Theft Watermark Layer + Transparent Interaction Shield */}
                <div
                  aria-hidden="true"
                  className="pointer-events-auto absolute inset-0 z-30 overflow-hidden"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                >
                  <svg className="h-full w-full opacity-[0.22]" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern
                        id="farhetna-watermark"
                        width="210"
                        height="120"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(-26)"
                      >
                        <text
                          x="105"
                          y="42"
                          textAnchor="middle"
                          fill="#5A0E19"
                          fontSize="16"
                          fontWeight="900"
                          fontFamily="Cairo, sans-serif"
                        >
                          معاينة فقط • فرحتنا
                        </text>
                        <text
                          x="105"
                          y="70"
                          textAnchor="middle"
                          fill="#8A5A19"
                          fontSize="12"
                          fontWeight="800"
                          fontFamily="Cairo, sans-serif"
                        >
                          PREVIEW ONLY — للطلب عبر واتساب
                        </text>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#farhetna-watermark)" />
                  </svg>
                </div>
              </div>

              {/* Privacy Blur Lock Overlay when Screenshot / Tab Switch / PrintScreen is detected */}
              {privacyLocked && (
                <div className="absolute inset-0 z-40 flex flex-col items-center justify-center rounded-[26px] border-2 border-[#E3BE72] bg-[#240409]/92 p-6 text-center text-ivory-50 backdrop-blur-md">
                  <div className="mb-3 text-4xl">🔒</div>
                  <h3 className="text-lg font-extrabold text-[#FFE5A8]">
                    المعاينة محمية من النسخ أو الالتقاط
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-ivory-100/85">
                    هذه الصفحة للمعاينة فقط. للحصول على كارت دعوتك الأصلي كامل الدقة بدون علامة
                    مائية مع الصوت وكود QR، اطلب التنفيذ عبر واتساب.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPrivacyLocked(false)}
                      className="rounded-full border border-[#E3BE72] bg-white/15 px-5 py-2 text-xs font-bold text-white hover:bg-white/25"
                    >
                      متابعة المعاينة
                    </button>
                    <a
                      href={orderWhatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white no-underline hover:bg-emerald-500"
                    >
                      اطلب النسخة الأصلية 💬
                    </a>
                  </div>
                </div>
              )}
            </div>

            <p className="mt-4 text-center text-[11px] font-semibold text-ivory-100/75">
              ⚠️ النسخة المعروضة للمعاينة بالعلامة المائية فقط — لا يمكن تحميلها أو استخدامها قبل
              التنفيذ عبر فريق فرحتنا.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
