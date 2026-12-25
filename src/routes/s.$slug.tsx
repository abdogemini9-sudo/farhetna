import { useCallback, useEffect, useRef, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { getPublicInvitationBySlug, getRoyalColorTheme } from '@/modules/invitations';

export const Route = createFileRoute('/s/$slug')({
  validateSearch: (search: Record<string, unknown>): { g?: string; url?: string } => ({
    g: typeof search.g === 'string' && search.g.length > 0 ? search.g : undefined,
    url: typeof search.url === 'string' && search.url.length > 0 ? search.url : undefined,
  }),
  loaderDeps: ({ search }) => ({ g: search.g }),
  loader: async ({ params, deps }) => {
    if (params.slug === 'demo') {
      return { data: null, configured: true, error: null };
    }
    return getPublicInvitationBySlug(params.slug, deps.g);
  },
  head: ({ loaderData, params }) => {
    const inv = loaderData?.data;
    const coupleLabel =
      inv?.content.groomName && inv?.content.brideName
        ? `${inv.content.groomName} & ${inv.content.brideName}`
        : inv?.event.title || 'ألف مبروك يا عروسة';
    const title = `🎊 ${coupleLabel} — اضغط واسمع المفاجأة وافتح كارت الدعوة 💌 | فرحتنا`;
    const description =
      'ألف مبروك يا عروسة ❤️ اضغط على الاستيكر واسمع الزغروطة والمفاجأة وافتح كارت الدعوة 💌';
    const ogImage =
      inv?.content.photoUrl ||
      'https://farhetna.dataanalysistopfoods.workers.dev/sound-sticker/wedding-sticker.webp';

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'فرحتنا | FARHETNA' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:image', content: ogImage },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: ogImage },
        { name: 'theme-color', content: getRoyalColorTheme(inv?.content.colorThemeId).accent },
      ],
      links: [
        {
          rel: 'canonical',
          href: `https://farhetna.dataanalysistopfoods.workers.dev/s/${params.slug}`,
        },
      ],
    };
  },
  component: InteractiveSoundStickerPage,
});

const WAVE_BARS = 19;

const CONFETTI_ITEMS = [
  { left: '12%', delay: '0ms', color: '#D8AC5C', size: 10 },
  { left: '24%', delay: '90ms', color: '#B92038', size: 8 },
  { left: '36%', delay: '160ms', color: '#FFF5E0', size: 9 },
  { left: '48%', delay: '60ms', color: '#F2C86E', size: 11 },
  { left: '60%', delay: '130ms', color: '#DC415A', size: 8 },
  { left: '72%', delay: '40ms', color: '#D8AC5C', size: 10 },
  { left: '84%', delay: '110ms', color: '#B92038', size: 9 },
  { left: '20%', delay: '220ms', color: '#F2C86E', size: 7 },
  { left: '66%', delay: '200ms', color: '#FFF5E0', size: 9 },
  { left: '80%', delay: '180ms', color: '#D8AC5C', size: 8 },
];

function InteractiveSoundStickerPage() {
  const { slug } = Route.useParams();
  const { g, url } = Route.useSearch();
  const { data } = Route.useLoaderData();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [bars, setBars] = useState<number[]>(() =>
    Array.from({ length: WAVE_BARS }, (_, i) => {
      const center = (WAVE_BARS - 1) / 2;
      const dist = 1 - Math.abs(i - center) / center;
      return Math.round(18 + dist * 28);
    }),
  );

  const pal = getRoyalColorTheme(data?.content.colorThemeId);

  const coupleTitle =
    data?.content.groomName && data?.content.brideName
      ? `${data.content.groomName} ♥ ${data.content.brideName}`
      : data?.event.title || 'أحمد ♥ منى';

  const isDemo = slug === 'demo' || !data;
  const safeExternalUrl =
    url && (url.startsWith('https://') || url.startsWith('http://') || url.startsWith('/'))
      ? url
      : null;

  const stopVisualizer = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setBars(
      Array.from({ length: WAVE_BARS }, (_, i) => {
        const center = (WAVE_BARS - 1) / 2;
        const dist = 1 - Math.abs(i - center) / center;
        return Math.round(18 + dist * 28);
      }),
    );
  }, []);

  const startVisualizer = useCallback(() => {
    const analyser = analyserRef.current;
    const freqData = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    const startTs = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
      }
      const next = Array.from({ length: WAVE_BARS }, (_, i) => {
        const center = (WAVE_BARS - 1) / 2;
        const envelope = 0.45 + 0.55 * (1 - Math.abs(i - center) / center);
        if (freqData && freqData.length > 0) {
          const bin = Math.min(freqData.length - 1, Math.floor((i / WAVE_BARS) * 28) + 2);
          const norm = (freqData[bin] ?? 0) / 255;
          const fallbackWave = 0.25 + 0.35 * Math.abs(Math.sin(elapsed * 11 + i * 0.65));
          const level = Math.max(norm, fallbackWave * 0.45);
          return Math.round(16 + level * 82 * envelope);
        }
        const wave = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 11 + i * 0.7));
        return Math.round(18 + wave * 74 * envelope);
      });
      setBars(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (audioEl) {
        audioEl.pause();
      }
    };
  }, []);

  const triggerStickerAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    setAudioError(null);
    // Prevent overlapping playback: always reset currentTime cleanly before play
    audio.pause();
    audio.currentTime = 0;
    audio.muted = muted;

    // Wire Web Audio AnalyserNode once on real user gesture
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx && !sourceConnectedRef.current) {
        const ctx = new AudioCtx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        const src = ctx.createMediaElementSource(audio);
        src.connect(analyser);
        analyser.connect(ctx.destination);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        sourceConnectedRef.current = true;
      }
      if (audioCtxRef.current?.state === 'suspended') {
        await audioCtxRef.current.resume();
      }
    } catch {
      // Fallback visualizer runs smoothly even if Web Audio API is unavailable
    }

    try {
      setBurstKey((k) => k + 1);
      await audio.play();
      setIsPlaying(true);
      setHasPlayed(true);
      startVisualizer();
    } catch {
      setAudioError('اضغط مرة أخرى لتشغيل الصوت (قد يكون الهاتف في وضع الصامت).');
      setIsPlaying(false);
      stopVisualizer();
    }
  }, [muted, startVisualizer, stopVisualizer]);

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  const experienceUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://farhetna.dataanalysistopfoods.workers.dev/s/${slug}`;

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `ألف مبروك يا عروسة ❤️\nاضغط هنا واسمع المفاجأة وافتح كارت الدعوة 💌\n${experienceUrl}`,
  )}`;

  return (
    <div
      dir="rtl"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-x-clip px-4 py-8"
      style={{
        background: `radial-gradient(circle at 50% 15%, ${pal.cardTop} 0%, ${pal.cardBottom} 58%, ${pal.envelopeFold} 100%)`,
      }}
    >
      {/* Inline Keyframes for synchronized sticker motion */}
      <style>{`
        @keyframes stickerBounce {
          0% { transform: scale(0.92) translateY(8px); }
          35% { transform: scale(1.045) translateY(-4px) rotate(-1.2deg); }
          68% { transform: scale(0.985) translateY(1px) rotate(1deg); }
          100% { transform: scale(1) translateY(0) rotate(0deg); }
        }
        @keyframes gentleSway {
          0%, 100% { transform: rotate(-0.9deg) translateY(0px); }
          50% { transform: rotate(0.9deg) translateY(-3px); }
        }
        @keyframes floatHeart {
          0% { opacity: 0; transform: translateY(12px) scale(0.6); }
          25% { opacity: 0.95; }
          100% { opacity: 0; transform: translateY(-64px) scale(1.15); }
        }
        @keyframes windowGlow {
          0%, 100% { opacity: 0.32; transform: scale(0.96); }
          50% { opacity: 0.85; transform: scale(1.14); }
        }
        @keyframes confettiFall {
          0% { opacity: 1; transform: translateY(-10px) rotate(0deg); }
          100% { opacity: 0; transform: translateY(230px) rotate(260deg); }
        }
        @keyframes ribbonShine {
          0% { transform: translateX(120%) skewX(-20deg); opacity: 0; }
          30% { opacity: 0.7; }
          100% { transform: translateX(-140%) skewX(-20deg); opacity: 0; }
        }
        .sticker-entrance { animation: stickerBounce 0.65s cubic-bezier(.22,1.28,.36,1) both; }
        .sticker-playing { animation: gentleSway 1.1s ease-in-out infinite; }
      `}</style>

      {/* Hidden Master Audio Element (Custom uploaded MP3/WAV if set, else Egyptian Zaghroota Master) */}
      <audio
        ref={audioRef}
        preload="auto"
        playsInline
        crossOrigin="anonymous"
        onEnded={() => {
          setIsPlaying(false);
          stopVisualizer();
        }}
        onError={() => {
          setAudioError('تعذر تحميل ملف الصوت. يرجى التحقق من الاتصال والمحاولة مجدداً.');
          setIsPlaying(false);
          stopVisualizer();
        }}
      >
        {data?.content.audioUrl && <source src={data.content.audioUrl} />}
        <source src="/sound-sticker/congratulations.mp3?v=2" type="audio/mpeg" />
        <source src="/sound-sticker/congratulations.wav?v=2" type="audio/wav" />
      </audio>

      {/* Main Luxury Egyptian Wedding Frame */}
      <div
        className="relative w-full max-w-md rounded-[32px] border-2 bg-[#FFFDF8]/92 px-5 py-6 text-center shadow-[0_24px_64px_rgba(30,10,14,0.18)] backdrop-blur-sm"
        style={{ borderColor: `${pal.gold}b3` }}
      >
        {/* Top Ornamental Header ("دعوة خاصة" inspired by luxury Egyptian wedding card) */}
        <div
          className="mb-1 flex items-center justify-center gap-2 text-xs font-extrabold tracking-wide"
          style={{ color: pal.accent }}
        >
          <span
            className="h-[1px] w-10"
            style={{ background: `linear-gradient(to left, ${pal.gold}, transparent)` }}
          />
          <span>♥ دعوة خاصة ♥</span>
          <span
            className="h-[1px] w-10"
            style={{ background: `linear-gradient(to right, ${pal.gold}, transparent)` }}
          />
        </div>

        <h1 className="font-serif text-2xl font-bold sm:text-3xl" style={{ color: pal.accentDark }}>
          {coupleTitle}
        </h1>
        <p className="mt-1 text-xs font-semibold text-stone-600">
          {isPlaying
            ? '🎶 ألف مبروك يا عروسة! الفرحة شغالة الآن...'
            : hasPlayed
              ? 'اضغط على الاستيكر مرة أخرى لإعادة الزغروطة 🔊'
              : '👇 اضغط على الاستيكر واسمع المفاجأة 🔊'}
        </p>

        {/* THE ENTIRE STICKER IS THE MAIN SOUND TRIGGER */}
        <div className="relative mx-auto my-3 flex w-full max-w-[330px] flex-col items-center">
          <button
            type="button"
            onClick={() => void triggerStickerAudio()}
            aria-label="اضغط على استيكر العريس والعروسة لسماع الزغروطة والتهنئة"
            className="group relative block w-full cursor-pointer select-none rounded-3xl p-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C89F5C]/60"
          >
            {/* Confetti burst on play */}
            {burstKey > 0 && isPlaying && (
              <div
                key={`confetti-${burstKey}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                {CONFETTI_ITEMS.map((c, idx) => (
                  <span
                    key={idx}
                    style={{
                      left: c.left,
                      top: '8%',
                      width: c.size,
                      height: c.size * 0.65,
                      backgroundColor: idx % 2 === 0 ? pal.gold : c.color,
                      animation: `confettiFall 1.7s ease-out ${c.delay} forwards`,
                    }}
                    className="absolute rounded-sm shadow-xs"
                  />
                ))}
              </div>
            )}

            {/* Floating hearts around bride & groom while playing */}
            {isPlaying && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
                <span
                  style={{
                    left: '10%',
                    top: '38%',
                    animation: 'floatHeart 1.8s ease-out infinite',
                  }}
                  className="absolute text-lg text-[#D93B54]"
                >
                  ❤️
                </span>
                <span
                  style={{
                    right: '10%',
                    top: '42%',
                    animation: 'floatHeart 1.8s ease-out 0.45s infinite',
                  }}
                  className="absolute text-base text-[#D93B54]"
                >
                  ❤️
                </span>
                <span
                  style={{
                    left: '22%',
                    top: '22%',
                    animation: 'floatHeart 2s ease-out 0.9s infinite',
                    color: pal.gold,
                  }}
                  className="absolute text-sm"
                >
                  ✨
                </span>
                <span
                  style={{
                    right: '20%',
                    top: '20%',
                    animation: 'floatHeart 2s ease-out 1.2s infinite',
                    color: pal.gold,
                  }}
                  className="absolute text-sm"
                >
                  ✨
                </span>
              </div>
            )}

            {/* Main 3D Sticker Artwork Container */}
            <div
              key={`sticker-${burstKey}`}
              className={`relative mx-auto w-full transition-transform duration-200 group-hover:scale-[1.02] group-active:scale-[0.97] ${
                isPlaying ? 'sticker-playing' : 'sticker-entrance'
              }`}
            >
              {/* Soft golden glow aligned over house attic window */}
              <div
                aria-hidden="true"
                style={{
                  left: '43%',
                  top: '15%',
                  width: '14%',
                  height: '14%',
                  background:
                    'radial-gradient(circle, rgba(255,224,128,0.85) 0%, rgba(255,224,128,0) 70%)',
                  animation: 'windowGlow 2.4s ease-in-out infinite',
                }}
                className="pointer-events-none absolute z-10 rounded-full"
              />

              {/* Golden diagonal shine sweep over the Arabic ribbon when playing */}
              {isPlaying && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[12%] bottom-[6%] z-10 h-[18%] overflow-hidden rounded-2xl"
                >
                  <div
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(255,244,200,0.65), transparent)',
                      animation: 'ribbonShine 1.8s ease-in-out infinite',
                    }}
                    className="h-full w-1/2"
                  />
                </div>
              )}

              <img
                src="/sound-sticker/wedding-sticker-clean.webp"
                alt="استيكر تهنئة زفاف عربي ثلاثي الأبعاد — ألف مبروك يا عروسة"
                className="mx-auto block h-auto w-full drop-shadow-[0_14px_24px_rgba(81,20,25,0.22)]"
              />

              {/* Personalized Real Couple Names Ribbon fused onto the 3D Sticker */}
              <div
                className="pointer-events-none relative z-20 mx-auto -mt-5 w-fit max-w-[90%] rounded-full border-2 px-5 py-1 shadow-[0_6px_16px_rgba(30,10,14,0.38)]"
                style={{
                  borderColor: pal.gold,
                  background: `linear-gradient(180deg, ${pal.accent}, ${pal.accentDark})`,
                }}
              >
                <span
                  className="block text-base font-extrabold tracking-wide text-[#FFE9B2] sm:text-lg"
                  style={{ fontFamily: "'Aref Ruqaa', 'Amiri', serif" }}
                >
                  {coupleTitle}
                </span>
              </div>
            </div>

            {/* Real Live Audio-Reactive Sound-Wave Bar */}
            <div
              className="mx-auto mt-2.5 flex w-fit items-center gap-3 rounded-full border-2 bg-[#FFF8EB] px-4 py-2 shadow-md"
              style={{ borderColor: pal.gold }}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-black shadow-inner transition-transform ${
                  isPlaying ? 'scale-105' : ''
                }`}
                style={{
                  background: `linear-gradient(135deg, ${pal.gold}, #B68232)`,
                  color: pal.accentDark,
                }}
              >
                {isPlaying ? '🔊' : '▶'}
              </span>
              <div aria-hidden="true" className="flex h-8 items-center gap-[3px]" dir="ltr">
                {bars.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${Math.max(18, Math.min(100, h))}%`,
                      background: `linear-gradient(to top, ${pal.accent}, ${pal.gold})`,
                    }}
                    className="w-[3px] rounded-full transition-[height] duration-75"
                  />
                ))}
              </div>
            </div>
          </button>

          {/* Accessible Replay & Mute Controls */}
          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => void triggerStickerAudio()}
              className="rounded-full border bg-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition hover:bg-[#FFF7EB]"
              style={{ borderColor: `${pal.gold}99`, color: pal.accentDark }}
            >
              {isPlaying ? '🔄 إعادة الصوت' : '🔊 تشغيل التهنئة'}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={muted}
              className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-bold text-stone-700 shadow-xs transition hover:bg-stone-50"
            >
              {muted ? '🔇 إلغاء الكتم' : '🔈 كتم الصوت'}
            </button>
          </div>

          {audioError && (
            <p role="alert" className="mt-2 text-xs font-bold text-rose-700">
              {audioError}
            </p>
          )}
        </div>

        {/* Prominent Ornate Invitation CTA ("افتح كارت الدعوة 💌") */}
        <div className="mt-4 space-y-2.5">
          {safeExternalUrl ? (
            <a
              href={safeExternalUrl}
              className="flex w-full items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-base font-extrabold text-[#FFF8EB] no-underline shadow-[0_10px_24px_rgba(30,10,14,0.3)] transition hover:brightness-110 active:scale-[0.98]"
              style={{
                borderColor: pal.gold,
                background: `linear-gradient(180deg, ${pal.accent}, ${pal.accentDark})`,
              }}
            >
              <span>افتح كارت الدعوة 💌</span>
            </a>
          ) : isDemo ? (
            <Link
              to="/demo/$tpl"
              params={{ tpl: 'royal-lanterns-velvet' }}
              className="flex w-full items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-base font-extrabold text-[#FFF8EB] no-underline shadow-[0_10px_24px_rgba(30,10,14,0.3)] transition hover:brightness-110 active:scale-[0.98]"
              style={{
                borderColor: pal.gold,
                background: `linear-gradient(180deg, ${pal.accent}, ${pal.accentDark})`,
              }}
            >
              <span>افتح كارت الدعوة 💌</span>
            </Link>
          ) : (
            <Link
              to="/i/$slug"
              params={{ slug }}
              search={g ? { g } : {}}
              className="flex w-full items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-base font-extrabold text-[#FFF8EB] no-underline shadow-[0_10px_24px_rgba(30,10,14,0.3)] transition hover:brightness-110 active:scale-[0.98]"
              style={{
                borderColor: pal.gold,
                background: `linear-gradient(180deg, ${pal.accent}, ${pal.accentDark})`,
              }}
            >
              <span>افتح كارت الدعوة 💌</span>
            </Link>
          )}

          {/* Share Sticker Experience on WhatsApp */}
          <a
            href={whatsappShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-700/25 bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white no-underline transition hover:bg-emerald-800"
          >
            <span>شارك المفاجأة على واتساب 💬</span>
          </a>
        </div>

        <p className="mt-4 text-[11px] font-semibold opacity-75" style={{ color: pal.accent }}>
          وجودكم .. سر سعادتنا ♥ • فرحتنا
        </p>
      </div>
    </div>
  );
}
