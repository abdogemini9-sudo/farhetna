import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import { buildNoIndexMeta } from '@/lib/seo';
import type { EventCategoryKey } from '@/lib/supabase';
import { useAuth } from '@/modules/auth';
import { createEvent, EVENT_CATEGORY_LABELS, listMyEvents, type EventRow } from '@/modules/events';
import {
  createInvitation,
  getRoyalColorTheme,
  listActiveTemplates,
  listMyInvitations,
  ROYAL_COLOR_THEMES,
  sanitizeSlug,
  sanitizeSlugInput,
  updateInvitationTemplate,
  uploadCouplePhoto,
  uploadInvitationAudio,
  type CelebrationSound,
  type InvitationContent,
  type InvitationRow,
  type TemplateRow,
} from '@/modules/invitations';
import { getTemplatePreset } from '@/modules/invitations/presets';
import {
  buildWhatsAppShareUrl,
  generateCoupleCardPng,
  generateInvitationQrCardPng,
  generateWeddingStoryVideo,
  generateWhatsAppStickerAssets,
  playCelebrationSound,
  SOUND_EFFECT_LABELS,
  STICKER_PHRASES,
} from '@/modules/sharing';

export const Route = createFileRoute('/studio')({
  head: () => ({ meta: buildNoIndexMeta('استوديو التنفيذ | فرحتنا') }),
  component: OwnerStudioPage,
});

interface DeliveryMeta {
  coupleTitle: string;
  eventLabel: string;
  dateText?: string;
  venue?: string;
  photo?: string;
  audioUrl?: string;
  accent?: string;
  gold?: string;
  namesEn: boolean;
}

function OwnerStudioPage() {
  const { user, loading: authLoading, configured } = useAuth();
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [eventsMap, setEventsMap] = useState<Record<string, EventRow>>({});
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // All-in-One Creation Form
  const [category, setCategory] = useState<EventCategoryKey>('wedding');
  const [templateKey, setTemplateKey] = useState('royal-lanterns-velvet');
  const [colorThemeId, setColorThemeId] = useState<string>(ROYAL_COLOR_THEMES[0]!.id);
  const [invLang, setInvLang] = useState<'ar' | 'en'>('ar');
  const [namesLang, setNamesLang] = useState<'ar' | 'en'>('ar');
  const [groomName, setGroomName] = useState('');
  const [brideName, setBrideName] = useState('');
  const [groomParents, setGroomParents] = useState('');
  const [brideParents, setBrideParents] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [dressCode, setDressCode] = useState('برجاء الالتزام بأناقة الحضور');
  const [message, setMessage] = useState(
    'يسعدنا ويشرفنا دعوتكم لحضور حفل زفافنا، وبحضوركم تكتمل فرحتنا.',
  );
  const [slug, setSlug] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [soundEffect, setSoundEffect] = useState<CelebrationSound>('zaghroota');
  const [stickerPhrase, setStickerPhrase] = useState<string>(STICKER_PHRASES[0]);
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [creating, setCreating] = useState(false);

  // Instant Delivery Pack Preview (Card PNG + 3D Sticker WebP/PNG + Luxury QR + Sound + 9:16 Story Video)
  const [deliveredSlug, setDeliveredSlug] = useState<string | null>(null);
  const [deliveredSound, setDeliveredSound] = useState<CelebrationSound>('zaghroota');
  const [deliveredMeta, setDeliveredMeta] = useState<DeliveryMeta | null>(null);
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string | null>(null);
  const [stickerPreviewUrl, setStickerPreviewUrl] = useState<string | null>(null);
  const [stickerWebpUrl, setStickerWebpUrl] = useState<string | null>(null);
  const [stickerAudioUrl, setStickerAudioUrl] = useState<string | null>(null);
  const [qrTargetMode, setQrTargetMode] = useState<'sticker' | 'invite'>('sticker');
  const [qrFramedUrl, setQrFramedUrl] = useState<string | null>(null);
  const [qrPureUrl, setQrPureUrl] = useState<string | null>(null);
  const [storyVideoUrl, setStoryVideoUrl] = useState<string | null>(null);
  const [storyVideoExt, setStoryVideoExt] = useState<'mp4' | 'webm'>('webm');
  const [generatingStory, setGeneratingStory] = useState(false);
  const [generatingAssets, setGeneratingAssets] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const loadStudio = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    const [invRes, evRes, tplRes] = await Promise.all([
      listMyInvitations(),
      listMyEvents(),
      listActiveTemplates(),
    ]);
    const err = invRes.error ?? evRes.error ?? tplRes.error;
    if (err) setError(err);
    setInvitations(invRes.data);
    const map: Record<string, EventRow> = {};
    for (const ev of evRes.data) map[ev.id] = ev;
    setEventsMap(map);
    setTemplates(tplRes.data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) void loadStudio();
  }, [user, loadStudio]);

  if (!configured) {
    return (
      <EmptyState
        title="استوديو التنفيذ بانتظار ربط Supabase"
        description="تأكد من إعداد متغيرات Supabase لبدء تنفيذ دعوات العملاء."
      />
    );
  }

  if (authLoading) return <LoadingState label="جارٍ فتح استوديو التنفيذ..." />;

  if (!user) {
    return (
      <EmptyState
        title="استوديو تنفيذ الدعوات (خاص بالإدارة والمصمم)"
        description="سجّل الدخول بحسابك لإنشاء دعوات العملاء، توليد صورة العروسين، استيكر الواتساب بالزغروطة والكود، وفيديو الستوري وإرسال الرابط مباشرة."
        action={
          <Link to="/login">
            <Button>تسجيل الدخول للاستوديو</Button>
          </Link>
        }
      />
    );
  }

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://farhetna.dataanalysistopfoods.workers.dev';

  async function handlePhotoUpload(file?: File) {
    if (!file || !user) return;
    setUploadingPhoto(true);
    setError(null);
    const res = await uploadCouplePhoto(user.id, file);
    setUploadingPhoto(false);
    if (res.error || !res.url) {
      setError(res.error ?? 'تعذر رفع صورة العروسين.');
      return;
    }
    setPhotoUrl(res.url);
  }

  async function handleAudioUpload(file?: File) {
    if (!file || !user) return;
    setUploadingAudio(true);
    setError(null);
    const res = await uploadInvitationAudio(user.id, file);
    setUploadingAudio(false);
    if (res.error || !res.url) {
      setError(res.error ?? 'تعذر رفع الملف الصوتي.');
      return;
    }
    setAudioUrl(res.url);
  }

  async function generateDeliveryAssets(params: {
    targetSlug: string;
    tplKey: string;
    colorId?: string;
    coupleTitle: string;
    eventLabel: string;
    dateStr?: string | null;
    venue?: string | null;
    photo?: string;
    customAudioUrl?: string;
    phrase: string;
    sound?: CelebrationSound;
    namesEn: boolean;
  }) {
    setGeneratingAssets(true);
    setStoryVideoUrl(null);
    const preset = getTemplatePreset(params.tplKey);
    const royalPal = getRoyalColorTheme(params.colorId);
    const useRoyalColors = params.tplKey === 'royal-lanterns-velvet';
    const activeAccent = useRoyalColors ? royalPal.accent : preset.theme.accent;
    const activeGold = useRoyalColors ? royalPal.gold : preset.theme.gold;
    const activeSurface = useRoyalColors ? royalPal.cardTop : preset.theme.surface;
    const inviteUrl = `${origin}/i/${params.targetSlug}`;
    const dateText = params.dateStr
      ? new Date(params.dateStr).toLocaleDateString('ar-EG', { dateStyle: 'full' })
      : undefined;
    const activeSound: CelebrationSound = params.sound ?? 'zaghroota';

    const [cardPng, stickerAssets, qrAssets] = await Promise.all([
      generateCoupleCardPng({
        coupleTitle: params.coupleTitle,
        eventLabel: params.eventLabel,
        dateText,
        venueText: params.venue ?? undefined,
        inviteUrl,
        photoUrl: params.photo || undefined,
        accent: activeAccent,
        surface: activeSurface,
        gold: activeGold,
        namesEn: params.namesEn,
      }),
      generateWhatsAppStickerAssets({
        phrase: params.phrase,
        coupleTitle: params.coupleTitle,
        inviteUrl,
        accent: activeAccent,
        gold: activeGold,
      }),
      generateInvitationQrCardPng({
        targetUrl: `${origin}/s/${params.targetSlug}`,
        coupleTitle: params.coupleTitle,
        subtitle: 'امسح الكود لفتح الدعوة وسماع الزغروطة 💌',
        accent: activeAccent,
        gold: activeGold,
      }),
    ]);

    setDeliveredSlug(params.targetSlug);
    setDeliveredSound(activeSound);
    setDeliveredMeta({
      coupleTitle: params.coupleTitle,
      eventLabel: params.eventLabel,
      dateText,
      venue: params.venue ?? undefined,
      photo: params.photo,
      audioUrl: params.customAudioUrl,
      accent: activeAccent,
      gold: activeGold,
      namesEn: params.namesEn,
    });
    setCardPreviewUrl(cardPng);
    setStickerPreviewUrl(stickerAssets.pngDataUrl);
    setStickerWebpUrl(stickerAssets.webpDataUrl);
    setQrTargetMode('sticker');
    setQrFramedUrl(qrAssets.framedQrDataUrl);
    setQrPureUrl(qrAssets.pureQrDataUrl);
    setStickerAudioUrl(params.customAudioUrl || '/sound-sticker/congratulations.mp3?v=2');
    setGeneratingAssets(false);
  }

  async function handleSwitchQrMode(mode: 'sticker' | 'invite') {
    if (!deliveredSlug || !deliveredMeta) return;
    setQrTargetMode(mode);
    const targetUrl =
      mode === 'sticker' ? `${origin}/s/${deliveredSlug}` : `${origin}/i/${deliveredSlug}`;
    const res = await generateInvitationQrCardPng({
      targetUrl,
      coupleTitle: deliveredMeta.coupleTitle,
      subtitle:
        mode === 'sticker'
          ? 'امسح الكود لفتح الدعوة وسماع الزغروطة 💌'
          : 'امسح الكود لفتح كارت الدعوة مباشرة 💌',
      accent: deliveredMeta.accent,
      gold: deliveredMeta.gold,
    });
    setQrFramedUrl(res.framedQrDataUrl);
    setQrPureUrl(res.pureQrDataUrl);
  }

  async function handleGenerateStoryVideo() {
    if (!deliveredMeta) return;
    setGeneratingStory(true);
    setError(null);
    try {
      const res = await generateWeddingStoryVideo({
        coupleTitle: deliveredMeta.coupleTitle,
        eventLabel: deliveredMeta.eventLabel,
        dateText: deliveredMeta.dateText,
        venueText: deliveredMeta.venue,
        photoUrl: deliveredMeta.photo,
        audioUrl: deliveredMeta.audioUrl,
        namesEn: deliveredMeta.namesEn,
      });
      setStoryVideoUrl(res.blobUrl);
      setStoryVideoExt(res.extension);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر توليد فيديو الستوري.');
    } finally {
      setGeneratingStory(false);
    }
  }

  async function handleCreateFullOrder(e: FormEvent) {
    e.preventDefault();
    if (!user) return;

    const cleanSlug = sanitizeSlug(slug);
    if (cleanSlug.length < 3) {
      setError('يرجى كتابة رابط إنجليزي للدعوة (3 أحرف على الأقل مثل: ahmed-hasnaa).');
      return;
    }

    setCreating(true);
    setError(null);

    const coupleTitle =
      groomName && brideName
        ? `${groomName.trim()} & ${brideName.trim()}`
        : groomName.trim() || brideName.trim() || 'مناسبة سعيدة';

    const eventTitle = `${EVENT_CATEGORY_LABELS[category]} ${coupleTitle}`;

    // 1. Create Event
    const evRes = await createEvent(user.id, {
      category,
      title: eventTitle,
      startsAt,
      venueName,
      venueAddress,
      mapUrl,
    });
    if (evRes.error || !evRes.data) {
      setCreating(false);
      setError(evRes.error ?? 'تعذر إنشاء المناسبة.');
      return;
    }

    // 2. Create & Immediately Publish Invitation
    const invRes = await createInvitation(user.id, {
      eventId: evRes.data.id,
      slug: cleanSlug,
      templateKey,
      lang: invLang,
      namesLang,
      groomName,
      brideName,
      groomParents,
      brideParents,
      message,
      dressCode,
      colorThemeId,
      photoUrl,
      audioUrl,
      soundEffect,
      stickerPhrase,
      publishImmediately: true,
      envelopeEnabled: true,
    });

    setCreating(false);
    if (invRes.error) {
      setError(invRes.error);
      return;
    }

    // 3. Auto-generate Couple Card PNG + Personalized 3D Sticker WebP/PNG + Luxury QR right away!
    await generateDeliveryAssets({
      targetSlug: cleanSlug,
      tplKey: templateKey,
      colorId: colorThemeId,
      coupleTitle,
      eventLabel: EVENT_CATEGORY_LABELS[category],
      dateStr: startsAt || null,
      venue: venueName || null,
      photo: photoUrl || undefined,
      customAudioUrl: audioUrl || undefined,
      phrase: stickerPhrase,
      sound: soundEffect,
      namesEn: namesLang === 'en',
    });

    await loadStudio();
  }

  function downloadDataUrl(dataUrl: string, filename: string) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    a.click();
  }

  async function copyLink(targetSlug: string) {
    const url = `${origin}/i/${targetSlug}`;
    await navigator.clipboard?.writeText(url);
    setCopiedSlug(targetSlug);
    setTimeout(() => setCopiedSlug(null), 1600);
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <StatusBadge tone="brand">استوديو التنفيذ السريع (صفحة واحدة لكل الشغل)</StatusBadge>
          <h1 className="mt-2 font-serif text-3xl font-bold text-brand-900">
            تنفيذ دعوة عميل + صورة العروسين + استيكر الواتساب
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            املا بيانات العميل مرة واحدة واضغط «إنشاء ونشر» — هيطلعلك الرابط المباشر + كارت صورة
            العروسين + استيكر واتساب بالزغروطة/ألف مبروك وكود QR جاهزين للإرسال فوراً!
          </p>
        </div>
        <Link to="/dashboard">
          <Button variant="secondary" size="sm">
            إدارة المناسبات المتقدمة
          </Button>
        </Link>
      </header>

      {error && <ErrorState message={error} />}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: All-in-One Creation Form */}
        <Card
          title="1. بيانات الدعوة والعميل"
          subtitle="كل الحقول المطلوبة لتنفيذ الدعوة والبطاقة والاستيكر في مكان واحد."
          className="lg:col-span-7"
        >
          <form onSubmit={(e) => void handleCreateFullOrder(e)} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">نوع المناسبة</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EventCategoryKey)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {(Object.entries(EVENT_CATEGORY_LABELS) as [EventCategoryKey, string][]).map(
                    ([k, lbl]) => (
                      <option key={k} value={k}>
                        {lbl}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">القالب</label>
                <select
                  value={templateKey}
                  onChange={(e) => setTemplateKey(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {templates.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.name_ar}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {templateKey === 'royal-lanterns-velvet' && (
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-brand-900">
                  🎨 لوحة ألوان القالب الملكي (نفس الـ 14 لون المخصصة في صفحة التجربة)
                </label>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {ROYAL_COLOR_THEMES.map((pal) => {
                    const selected = pal.id === colorThemeId;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setColorThemeId(pal.id)}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-start text-[11px] font-bold transition ${
                          selected
                            ? 'border-brand-800 bg-brand-50 text-brand-900 ring-2 ring-gold-500/60'
                            : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                        }`}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full"
                          style={{
                            background: `linear-gradient(135deg, ${pal.accent} 58%, ${pal.gold} 58%)`,
                          }}
                        />
                        <span className="truncate">{pal.nameAr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">لغة الدعوة</label>
                <select
                  value={invLang}
                  onChange={(e) => setInvLang(e.target.value as 'ar' | 'en')}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="ar">العربية (RTL)</option>
                  <option value="en">English (LTR)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  لغة أسماء العروسين
                </label>
                <select
                  value={namesLang}
                  onChange={(e) => setNamesLang(e.target.value as 'ar' | 'en')}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="ar">عربي (أحمد &amp; حسناء)</option>
                  <option value="en">English Serif (Ahmed &amp; Hasnaa)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">اسم العريس</label>
                <input
                  type="text"
                  required
                  dir={namesLang === 'en' ? 'ltr' : 'rtl'}
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                  placeholder={namesLang === 'en' ? 'Ahmed' : 'أحمد'}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">اسم العروس</label>
                <input
                  type="text"
                  required
                  dir={namesLang === 'en' ? 'ltr' : 'rtl'}
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                  placeholder={namesLang === 'en' ? 'Hasnaa' : 'حسناء'}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  أسرة العريس (اختياري)
                </label>
                <input
                  type="text"
                  value={groomParents}
                  onChange={(e) => setGroomParents(e.target.value)}
                  placeholder="م. محمد إبراهيم وحرمه"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  أسرة العروس (اختياري)
                </label>
                <input
                  type="text"
                  value={brideParents}
                  onChange={(e) => setBrideParents(e.target.value)}
                  placeholder="م. محمد خلف وحرمه"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  التاريخ والوقت
                </label>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  اسم القاعة / المكان
                </label>
                <input
                  type="text"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="قاعة لارين"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">العنوان</label>
                <input
                  type="text"
                  value={venueAddress}
                  onChange={(e) => setVenueAddress(e.target.value)}
                  placeholder="مدينة نصر، القاهرة"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  رابط خريطة Google Maps (اختياري)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={mapUrl}
                  onChange={(e) => setMapUrl(e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Dress Code (Royal Card 3rd Column) */}
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                🤵 ملاحظة الحضور / Dress Code (تظهر في القالب الملكي)
              </label>
              <input
                type="text"
                value={dressCode}
                onChange={(e) => setDressCode(e.target.value)}
                placeholder="برجاء الالتزام بأناقة الحضور"
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            {/* Couple Photo + Custom MP3/WAV Song Upload */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-800/15 bg-ivory-50 p-4">
                <label className="mb-1.5 block text-xs font-extrabold text-brand-900">
                  📸 صورة العروسين (اختياري)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto}
                    onChange={(e) => void handlePhotoUpload(e.target.files?.[0])}
                    className="w-full text-xs"
                  />
                  {uploadingPhoto && (
                    <span className="text-xs font-bold text-brand-800">جارٍ الرفع...</span>
                  )}
                  {photoUrl && (
                    <img
                      src={photoUrl}
                      alt="صورة العروسين"
                      className="h-12 w-12 rounded-full border-2 border-gold-500 object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-brand-800/15 bg-ivory-50 p-4">
                <label className="mb-1.5 block text-xs font-extrabold text-brand-900">
                  🎵 رفع أغنية أو تهنئة MP3/WAV مخصصة (اختياري)
                </label>
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/m4a,audio/ogg,audio/webm"
                    disabled={uploadingAudio}
                    onChange={(e) => void handleAudioUpload(e.target.files?.[0])}
                    className="w-full text-xs"
                  />
                  {uploadingAudio && (
                    <span className="text-xs font-bold text-brand-800">جارٍ رفع الصوت...</span>
                  )}
                  {audioUrl ? (
                    <div className="space-y-1">
                      <audio controls src={audioUrl} className="h-8 w-full" />
                      <button
                        type="button"
                        onClick={() => setAudioUrl('')}
                        className="text-[11px] font-bold text-rose-700 underline"
                      >
                        حذف الصوت المخصص (الرجوع للزغروطة الافتراضية)
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-stone-500">
                      لو سبته فاضي هيشتغل صوت الزغروطة المصرية + «ألف مبروك يا عروسة!» تلقائياً.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Sound Effect & WhatsApp Sticker Phrase */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  🔊 صوت فتح الظرف (زغروطة / ألف مبروك)
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={soundEffect}
                    onChange={(e) => setSoundEffect(e.target.value as CelebrationSound)}
                    className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold"
                  >
                    {(Object.entries(SOUND_EFFECT_LABELS) as [CelebrationSound, string][]).map(
                      ([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ),
                    )}
                  </select>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => playCelebrationSound(soundEffect)}
                  >
                    جرّب
                  </Button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  🎊 عبارة استيكر الواتساب
                </label>
                <select
                  value={stickerPhrase}
                  onChange={(e) => setStickerPhrase(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold"
                >
                  {STICKER_PHRASES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  رابط الدعوة (إنجليزي — مثال: ahmed-hasnaa)
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  autoComplete="off"
                  spellCheck={false}
                  value={slug}
                  onChange={(e) => setSlug(sanitizeSlugInput(e.target.value))}
                  onBlur={() => setSlug((prev) => sanitizeSlug(prev))}
                  placeholder="ahmed-hasnaa"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  رقم واتساب العميل للتسليم (اختياري)
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="01001234567"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">رسالة الدعوة</label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={creating || generatingAssets}
            >
              {creating || generatingAssets
                ? 'جارٍ إنشاء الدعوة وتوليد الكارت والاستيكر...'
                : '✨ إنشاء ونشر الدعوة + توليد الكارت والاستيكر فوراً'}
            </Button>
          </form>
        </Card>

        {/* Right: Instant Delivery Pack (Link + WhatsApp + Couple Card PNG + Sticker PNG) */}
        <Card
          title="2. حزمة التسليم الجاهزة للعميل"
          subtitle="الرابط المباشر + بطاقة صورة العروسين + استيكر الواتساب بكود QR."
          className="lg:col-span-5"
        >
          {!deliveredSlug ? (
            <EmptyState
              title="جاهز للتوليد الفوري"
              description="املا بيانات العميل واضغط «إنشاء ونشر» أو اختر أي دعوة منفذة بالأسفل لتوليد كارت العروسين واستيكر الواتساب فوراً."
            />
          ) : (
            <div className="space-y-5">
              {/* Direct Link Box */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs font-extrabold text-emerald-900">
                  ✅ الدعوة منشورة ولايف الآن!
                </p>
                <code dir="ltr" className="mt-1 block break-all text-xs font-bold text-emerald-800">
                  {origin}/i/{deliveredSlug}
                </code>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => void copyLink(deliveredSlug)}>
                    {copiedSlug === deliveredSlug ? 'تم النسخ ✓' : 'نسخ الرابط'}
                  </Button>
                  <a
                    href={buildWhatsAppShareUrl({
                      phone: clientPhone,
                      inviteUrl: `${origin}/i/${deliveredSlug}`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white no-underline hover:bg-emerald-800"
                  >
                    إرسال على واتساب 💬
                  </a>
                  <Link to="/i/$slug" params={{ slug: deliveredSlug }}>
                    <Button variant="secondary" size="sm">
                      فتح الدعوة
                    </Button>
                  </Link>
                  <Link to="/s/$slug" params={{ slug: deliveredSlug }}>
                    <Button variant="secondary" size="sm">
                      🎉 صفحة الاستيكر الصوتي
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Bride & Groom Sticker Preview + Interactive Sound + WebP/PNG/WAV Downloads */}
              {stickerPreviewUrl && (
                <div className="rounded-2xl border border-brand-800/15 bg-ivory-50 p-4 text-center">
                  <p className="mb-1 text-xs font-extrabold text-brand-900">
                    👰🤵 استيكر العريس والعروسة للواتساب (512×512 شفاف + صوت)
                  </p>
                  <p className="mb-2 text-[11px] text-stone-500">
                    اضغط على الاستيكر لسماع الصوت 🔊
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (stickerAudioUrl) {
                        void new Audio(stickerAudioUrl).play().catch(() => {
                          playCelebrationSound(deliveredSound);
                        });
                      } else {
                        playCelebrationSound(deliveredSound);
                      }
                    }}
                    title="اضغط لسماع صوت الاستيكر"
                    className="group relative mx-auto block rounded-full transition-transform hover:scale-105 active:scale-95"
                  >
                    <img
                      src={stickerPreviewUrl}
                      alt="استيكر واتساب"
                      className="mx-auto h-52 w-52 object-contain drop-shadow-md"
                    />
                  </button>

                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        downloadDataUrl(
                          stickerWebpUrl || stickerPreviewUrl,
                          `whatsapp-sticker-${deliveredSlug}.webp`,
                        )
                      }
                    >
                      تحميل استيكر واتساب (WebP)
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        downloadDataUrl(stickerPreviewUrl, `sticker-${deliveredSlug}.png`)
                      }
                    >
                      تحميل (PNG)
                    </Button>
                  </div>

                  {stickerAudioUrl && (
                    <div className="mt-4 rounded-xl border border-gold-500/30 bg-white p-3">
                      <p className="mb-2 text-[11px] font-bold text-brand-900">
                        🔊 صوت الاستيكر (الزغروطة المكررة مرتين / الصوت المخصص)
                      </p>
                      <audio
                        controls
                        src={stickerAudioUrl}
                        className="mx-auto h-9 w-full max-w-xs"
                      />
                      <div className="mt-2 flex justify-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            void new Audio(stickerAudioUrl).play().catch(() => {
                              playCelebrationSound(deliveredSound);
                            });
                          }}
                        >
                          تشغيل الصوت 🔊
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            downloadDataUrl(
                              stickerAudioUrl,
                              `sound-${deliveredSlug}.${stickerAudioUrl.includes('.wav') ? 'wav' : 'mp3'}`,
                            )
                          }
                        >
                          تحميل الصوت ({stickerAudioUrl.includes('.wav') ? 'WAV' : 'MP3'})
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Standalone Luxury Invitation QR Code Card (1024x1024 PNG + Pure QR) */}
              {qrFramedUrl && (
                <div className="rounded-2xl border border-gold-500/45 bg-ivory-50 p-4 text-center">
                  <p className="mb-1 text-xs font-extrabold text-brand-900">
                    📱 كود QR فاخر للدعوة (1024×1024 جاهز للطباعة والواتساب)
                  </p>
                  <div className="my-2 flex justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleSwitchQrMode('sticker')}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        qrTargetMode === 'sticker'
                          ? 'bg-brand-800 text-ivory-50'
                          : 'border border-brand-800/20 bg-white text-brand-900'
                      }`}
                    >
                      QR صفحة الاستيكر الصوتي (/s)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSwitchQrMode('invite')}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        qrTargetMode === 'invite'
                          ? 'bg-brand-800 text-ivory-50'
                          : 'border border-brand-800/20 bg-white text-brand-900'
                      }`}
                    >
                      QR كارت الدعوة المباشر (/i)
                    </button>
                  </div>
                  <img
                    src={qrFramedUrl}
                    alt="كود QR الدعوة"
                    className="mx-auto h-52 w-52 rounded-2xl border border-gold-500/50 object-contain shadow-sm"
                  />
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        downloadDataUrl(
                          qrFramedUrl,
                          `qr-royal-${deliveredSlug}-${qrTargetMode}.png`,
                        )
                      }
                    >
                      تحميل كارت QR الفاخر (PNG) ⬇️
                    </Button>
                    {qrPureUrl && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          downloadDataUrl(qrPureUrl, `qr-pure-${deliveredSlug}-${qrTargetMode}.png`)
                        }
                      >
                        تحميل QR صافي (PNG)
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* 9:16 WhatsApp Status / Instagram Reels Story Video Generator */}
              <div className="rounded-2xl border border-gold-500/40 bg-ivory-50 p-4 text-center">
                <p className="mb-1 text-xs font-extrabold text-brand-900">
                  🎬 فيديو ستوري للواتساب والإنستجرام (9:16 بالصوت والأنيميشن)
                </p>
                <p className="mb-3 text-[11px] text-stone-500">
                  يولّد فيديو عمودي جاهز للستوري بأسماء العروسين والزغروطة أو الأغنية المرفوعة!
                </p>
                {storyVideoUrl ? (
                  <div className="space-y-3">
                    <video
                      controls
                      playsInline
                      src={storyVideoUrl}
                      className="mx-auto max-h-72 rounded-xl border-2 border-gold-500 shadow-md"
                    />
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          downloadDataUrl(storyVideoUrl, `story-${deliveredSlug}.${storyVideoExt}`)
                        }
                      >
                        تحميل فيديو الستوري ({storyVideoExt.toUpperCase()}) ⬇️
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={generatingStory}
                        onClick={() => void handleGenerateStoryVideo()}
                      >
                        إعادة التوليد
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    disabled={generatingStory}
                    onClick={() => void handleGenerateStoryVideo()}
                  >
                    {generatingStory
                      ? 'جارٍ تسجيل فيديو الستوري بالصوت (~5 ثوانٍ)...'
                      : '🎬 توليد فيديو ستوري للواتساب بالصوت'}
                  </Button>
                )}
              </div>

              {/* Couple Card PNG Preview & Download */}
              {cardPreviewUrl && (
                <div className="rounded-2xl border border-brand-800/15 bg-ivory-50 p-4 text-center">
                  <p className="mb-2 text-xs font-extrabold text-brand-900">
                    🖼️ كارت / صورة العروسين للواتساب والستوري (1080×1440 PNG)
                  </p>
                  <img
                    src={cardPreviewUrl}
                    alt="كارت العروسين"
                    className="mx-auto max-h-64 rounded-xl border border-gold-500/40 shadow-sm"
                  />
                  <Button
                    size="sm"
                    className="mt-3"
                    onClick={() => downloadDataUrl(cardPreviewUrl, `card-${deliveredSlug}.png`)}
                  >
                    تحميل صورة العروسين PNG
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* All Executed Invitations List */}
      <Card title={`الدعوات المنفذة للعملاء (${invitations.length})`}>
        {loading ? (
          <LoadingState label="جارٍ تحميل الدعوات..." />
        ) : invitations.length === 0 ? (
          <EmptyState
            title="لم تنفذ أي دعوة بعد"
            description="أنشئ أول دعوة من النموذج بالأعلى وستظهر هنا مع أزرار النسخ والواتساب والكارت والاستيكر."
          />
        ) : (
          <ul className="space-y-3">
            {invitations.map((inv) => {
              const ev = eventsMap[inv.event_id];
              const content = (inv.content ?? {}) as InvitationContent;
              const coupleTitle =
                content.groomName && content.brideName
                  ? `${content.groomName} & ${content.brideName}`
                  : ev?.title || inv.slug;

              return (
                <li
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-800/12 bg-ivory-50 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm text-brand-900">{coupleTitle}</strong>
                      <code dir="ltr" className="text-xs text-stone-500">
                        /i/{inv.slug}
                      </code>
                      <StatusBadge tone={inv.status === 'published' ? 'success' : 'warning'}>
                        {inv.status === 'published' ? 'منشورة' : 'مسودة'}
                      </StatusBadge>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[11px] font-bold text-stone-500">القالب:</span>
                      <select
                        aria-label="تبديل القالب"
                        value={inv.template_key}
                        onChange={(e) => {
                          void updateInvitationTemplate(inv.id, e.target.value).then(() =>
                            loadStudio(),
                          );
                        }}
                        className="rounded-lg border border-brand-800/20 bg-white px-2 py-0.5 text-xs font-bold text-brand-900"
                      >
                        {templates.map((t) => (
                          <option key={t.key} value={t.key}>
                            {t.name_ar}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button size="sm" onClick={() => void copyLink(inv.slug)}>
                      {copiedSlug === inv.slug ? 'تم النسخ ✓' : 'نسخ الرابط'}
                    </Button>
                    <a
                      href={buildWhatsAppShareUrl({ inviteUrl: `${origin}/s/${inv.slug}` })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white no-underline hover:bg-emerald-800"
                    >
                      واتساب
                    </a>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        void generateDeliveryAssets({
                          targetSlug: inv.slug,
                          tplKey: inv.template_key,
                          colorId: content.colorThemeId,
                          coupleTitle,
                          eventLabel: ev ? EVENT_CATEGORY_LABELS[ev.category] : 'حفل زفاف',
                          dateStr: ev?.starts_at,
                          venue: ev?.venue_name,
                          photo: content.photoUrl,
                          customAudioUrl: content.audioUrl,
                          phrase: content.stickerPhrase || STICKER_PHRASES[0],
                          sound: content.soundEffect || 'zaghroota',
                          namesEn: content.namesLang === 'en',
                        })
                      }
                    >
                      توليد الكارت والاستيكر والستوري
                    </Button>
                    <Link to="/s/$slug" params={{ slug: inv.slug }}>
                      <Button variant="secondary" size="sm">
                        الاستيكر الصوتي
                      </Button>
                    </Link>
                    <Link to="/invitations/$id" params={{ id: inv.id }}>
                      <Button variant="secondary" size="sm">
                        الضيوف
                      </Button>
                    </Link>
                    <Link to="/i/$slug" params={{ slug: inv.slug }}>
                      <Button variant="ghost" size="sm">
                        فتح
                      </Button>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
