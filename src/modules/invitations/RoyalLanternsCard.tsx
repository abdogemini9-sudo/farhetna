import { useEffect, useMemo, useState } from 'react';
import { getRoyalColorTheme, type RoyalColorTheme } from './colorThemes';
import type { PublicInvitationPayload } from './service';

const PETALS = [
  { left: '8%', delay: '0s', dur: '7.5s', size: 12, rot: 25 },
  { left: '22%', delay: '1.8s', dur: '8.5s', size: 10, rot: -30 },
  { left: '38%', delay: '3.2s', dur: '9s', size: 13, rot: 40 },
  { left: '62%', delay: '0.9s', dur: '8s', size: 11, rot: -20 },
  { left: '78%', delay: '2.4s', dur: '7.2s', size: 12, rot: 35 },
  { left: '91%', delay: '4.1s', dur: '8.8s', size: 9, rot: -45 },
];

const STATIC_WAVE = [28, 45, 72, 52, 92, 64, 100, 74, 86, 56, 78, 42, 60, 34];

/**
 * Isolated 1-second royal countdown ribbon so parent forms never re-render.
 */
export function RoyalCountdownRibbon({
  dateStr,
  en,
  palette,
}: {
  dateStr: string;
  en: boolean;
  palette?: RoyalColorTheme;
}) {
  const [now, setNow] = useState(() => Date.now());
  const pal = palette ?? getRoyalColorTheme();

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const target = useMemo(() => new Date(dateStr).getTime(), [dateStr]);
  if (!Number.isFinite(target) || target <= now) return null;

  const diff = target - now;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  return (
    <div
      className="mx-auto mt-4 max-w-[340px] rounded-[26px] border-2 px-4 py-2.5 text-[#FFF8EB] shadow-[0_8px_20px_rgba(0,0,0,0.28)]"
      style={{
        borderColor: pal.gold,
        background: `linear-gradient(180deg, ${pal.accent} 0%, ${pal.accentDark} 100%)`,
      }}
    >
      <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#F3D79B]">
        <span>{en ? 'Time Until Celebration' : 'متبقي على الحفل'}</span>
        <span aria-hidden="true">⏳</span>
      </div>
      <div className="mt-1 flex items-center justify-center gap-3 text-xs font-extrabold tabular-nums">
        <span>
          <strong className="text-base text-[#FFE4A3]">{days}</strong> {en ? 'd' : 'يوم'}
        </span>
        <span>
          <strong className="text-base text-[#FFE4A3]">{hours}</strong> {en ? 'h' : 'ساعة'}
        </span>
        <span>
          <strong className="text-base text-[#FFE4A3]">{minutes}</strong> {en ? 'm' : 'دقيقة'}
        </span>
        <span>
          <strong className="text-base text-[#FFE4A3]">{seconds}</strong> {en ? 's' : 'ثانية'}
        </span>
      </div>
    </div>
  );
}

/**
 * Interactive Royal Music / Zaghroota waveform button bar.
 */
export function RoyalMusicBar({
  isPlaying,
  onToggle,
  en,
  compact = false,
  palette,
}: {
  isPlaying: boolean;
  onToggle: () => void;
  en: boolean;
  compact?: boolean;
  palette?: RoyalColorTheme;
}) {
  const pal = palette ?? getRoyalColorTheme();
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? 'إيقاف الصوت' : 'استمع للموسيقى والزغروطة'}
      className={`mx-auto inline-flex cursor-pointer items-center gap-3 rounded-full border bg-[#FFF8EB]/95 shadow-sm transition hover:scale-[1.02] active:scale-95 ${
        compact ? 'px-3.5 py-1.5 text-xs' : 'mt-3.5 px-4 py-2 text-xs'
      }`}
      style={{ borderColor: pal.gold }}
    >
      <span
        className="grid h-8 w-8 place-items-center rounded-full text-sm text-[#3F0E13] shadow-inner"
        style={{ background: `linear-gradient(135deg, #F0CE82, ${pal.gold})` }}
      >
        {isPlaying ? '⏸' : '🎵'}
      </span>
      <span className="font-extrabold" style={{ color: pal.accent }}>
        {isPlaying
          ? en
            ? 'Playing Music...'
            : 'الصوت شغال الآن...'
          : en
            ? 'Listen to Music'
            : 'استمع للموسيقى'}
      </span>
      <span className="flex h-5 items-center gap-[2.5px]" dir="ltr" aria-hidden="true">
        {STATIC_WAVE.map((h, i) => (
          <span
            key={i}
            style={{
              height: `${h}%`,
              background: `linear-gradient(to top, ${pal.accent}, ${pal.gold})`,
              animation: isPlaying
                ? `royalWave 0.65s ease-in-out ${(i % 5) * 0.11}s infinite alternate`
                : 'none',
            }}
            className="w-[2.5px] rounded-full"
          />
        ))}
      </span>
    </button>
  );
}

interface RoyalEnvelopeProps {
  invitation: PublicInvitationPayload;
  en: boolean;
  namesEn: boolean;
  displayGroom?: string;
  displayBride?: string;
  hasCouple: boolean;
  coupleFont: string;
  isPlaying: boolean;
  onToggleAudio: () => void;
  onOpenEnvelope: () => void;
}

/**
 * Full-screen Royal Egyptian Lanterns & Velvet Envelope cover supporting all 14 luxury palettes.
 */
export function RoyalLanternsEnvelopeCover({
  invitation,
  en,
  namesEn,
  displayGroom,
  displayBride,
  hasCouple,
  coupleFont,
  isPlaying,
  onToggleAudio,
  onOpenEnvelope,
}: RoyalEnvelopeProps) {
  const { content, event, guest } = invitation;
  const pal = getRoyalColorTheme(content.colorThemeId);
  const [opening, setOpening] = useState(false);

  const dateLine = event.starts_at
    ? new Date(event.starts_at).toLocaleDateString(en ? 'en-US' : 'ar-EG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;
  const timeLine = event.starts_at
    ? new Date(event.starts_at).toLocaleTimeString(en ? 'en-US' : 'ar-EG', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  function triggerOpen() {
    if (opening) return;
    setOpening(true);
    setTimeout(() => {
      onOpenEnvelope();
    }, 620);
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto px-3 py-4 sm:py-6"
      style={{ background: pal.outerBg }}
    >
      <style>{`
        @keyframes petalFall {
          0% { transform: translateY(-20px) translateX(0px) rotate(0deg); opacity: 0; }
          15% { opacity: 0.85; }
          85% { opacity: 0.75; }
          100% { transform: translateY(520px) translateX(28px) rotate(240deg); opacity: 0; }
        }
        @keyframes lanternGlow {
          0%, 100% { opacity: 0.75; filter: drop-shadow(0 0 8px rgba(255,212,112,0.55)); }
          50% { opacity: 1; filter: drop-shadow(0 0 18px rgba(255,222,135,0.95)); }
        }
        @keyframes royalWave {
          0% { transform: scaleY(0.35); }
          100% { transform: scaleY(1.1); }
        }
        @keyframes envelopeOpenOut {
          0% { transform: scale(1) translateY(0); opacity: 1; }
          45% { transform: scale(1.03) translateY(-8px); opacity: 0.96; }
          100% { transform: scale(1.12) translateY(-34px); opacity: 0; }
        }
        .royal-opening { animation: envelopeOpenOut 0.62s cubic-bezier(.22,1,.36,1) forwards; }
      `}</style>

      <div className="mx-auto flex min-h-full max-w-[440px] items-center justify-center">
        <div
          className={`relative w-full overflow-hidden rounded-[28px] border-[3px] text-center shadow-[0_28px_70px_rgba(0,0,0,0.55)] ${
            opening ? 'royal-opening' : ''
          }`}
          style={{
            borderColor: pal.gold,
            background: `linear-gradient(180deg, ${pal.cardTop} 0%, ${pal.cardBottom} 100%)`,
            color: pal.text,
          }}
        >
          {/* Inner thin metallic frame */}
          <div
            className="pointer-events-none absolute inset-2 z-20 rounded-[22px] border"
            style={{ borderColor: `${pal.gold}b0` }}
          />

          {/* Falling rose petals */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          >
            {PETALS.map((p, idx) => (
              <span
                key={idx}
                style={{
                  left: p.left,
                  top: '-16px',
                  width: p.size,
                  height: p.size * 0.72,
                  borderRadius: '70% 30% 60% 40%',
                  background: `linear-gradient(135deg, ${pal.accent}, ${pal.gold})`,
                  animation: `petalFall ${p.dur} linear ${p.delay} infinite`,
                }}
                className="absolute shadow-xs"
              />
            ))}
          </div>

          {/* Top Hero: Glowing Lanterns, Drapes, Roses & Couple */}
          <div
            className="relative w-full overflow-hidden"
            style={{ backgroundColor: pal.accentDark }}
          >
            {content.photoUrl ? (
              <div className="relative h-64 w-full overflow-hidden">
                <img
                  src={content.photoUrl}
                  alt={event.title}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, ${pal.accentDark}bb 0%, transparent 45%, ${pal.cardTop}f2 100%)`,
                  }}
                />
                <div className="absolute inset-x-0 top-3 text-center">
                  <span
                    className="inline-block rounded-full border px-4 py-1 text-xs font-extrabold text-[#FFE5A8] backdrop-blur-xs"
                    style={{ borderColor: `${pal.gold}b0`, backgroundColor: `${pal.accent}cc` }}
                  >
                    ♥ {en ? 'Special Invitation' : 'دعوة خاصة'} ♥
                  </span>
                </div>
              </div>
            ) : (
              <div className="relative">
                <img
                  src="/royal-card/hero-lanterns-couple.webp"
                  alt="دعوة زفاف ملكية — فوانيس ذهبية وعريس وعروسة"
                  className="block h-auto w-full object-cover"
                />
                {pal.id !== 'royal-burgundy' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 mix-blend-color opacity-45"
                    style={{ backgroundColor: pal.accent }}
                  />
                )}
                <span
                  aria-hidden="true"
                  style={{
                    left: '14%',
                    top: '22%',
                    width: '12%',
                    height: '22%',
                    background:
                      'radial-gradient(circle, rgba(255,226,136,0.6) 0%, rgba(255,226,136,0) 70%)',
                    animation: 'lanternGlow 2.6s ease-in-out infinite',
                  }}
                  className="pointer-events-none absolute rounded-full"
                />
                <span
                  aria-hidden="true"
                  style={{
                    right: '14%',
                    top: '22%',
                    width: '12%',
                    height: '22%',
                    background:
                      'radial-gradient(circle, rgba(255,226,136,0.6) 0%, rgba(255,226,136,0) 70%)',
                    animation: 'lanternGlow 2.6s ease-in-out 0.8s infinite',
                  }}
                  className="pointer-events-none absolute rounded-full"
                />
              </div>
            )}
          </div>

          {/* Interactive V-Fold Envelope + Glossy Double-Heart Wax Seal */}
          <div className="relative z-10 -mt-7">
            <svg
              viewBox="0 0 440 72"
              className="block w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon points="0,0 220,56 0,72" fill={pal.envelopeFold} />
              <polygon points="440,0 220,56 440,72" fill={pal.envelopeFold} />
              <polygon points="0,72 220,38 440,72" fill={pal.cardTop} />
              <polyline points="0,2 220,56 440,2" fill="none" stroke={pal.gold} strokeWidth="2.4" />
            </svg>

            <button
              type="button"
              onClick={triggerOpen}
              aria-label={en ? 'Break Wax Seal & Open Invitation' : 'افتح ختم الشمع والدعوة'}
              className={`absolute left-1/2 top-4 -translate-x-1/2 cursor-pointer rounded-full border-2 p-3 text-[#FFE4A3] shadow-[0_6px_16px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:scale-110 active:scale-95 ${
                opening ? 'scale-125 rotate-12 opacity-0' : ''
              }`}
              style={{
                borderColor: pal.gold,
                background: `linear-gradient(135deg, ${pal.accent}, ${pal.accentDark})`,
              }}
            >
              <span className="block text-lg leading-none">♥♥</span>
            </button>
          </div>

          {/* Card Content Body */}
          <div className="relative z-10 px-5 pb-6 pt-3">
            {guest && (
              <div
                className="mx-auto mb-2.5 w-fit rounded-full border bg-[#FFFDF8]/90 px-4 py-1 text-xs font-extrabold shadow-xs"
                style={{ borderColor: `${pal.gold}b0`, color: pal.accent }}
              >
                {guest.greeting || (en ? 'Specially Invited' : 'دعوة خاصة لحضرة')}:{' '}
                <span>{guest.full_name}</span>
              </div>
            )}

            {hasCouple ? (
              <h1
                className={`text-4xl font-extrabold sm:text-[42px] ${namesEn ? 'italic' : ''}`}
                style={{ fontFamily: coupleFont, color: pal.accent }}
                dir={namesEn ? 'ltr' : 'rtl'}
              >
                {displayGroom} <span className="text-2xl text-rose-700">♥</span> {displayBride}
              </h1>
            ) : (
              <h1
                className="text-3xl font-extrabold"
                style={{ fontFamily: coupleFont, color: pal.accent }}
              >
                {event.title}
              </h1>
            )}

            <p className="mt-1.5 text-sm font-bold opacity-90">
              {en
                ? 'Cordially invite you to celebrate their wedding'
                : 'يشرفان بدعوتكم لحضور حفل زفافهما'}
            </p>

            <div className="mx-auto my-3 flex items-center justify-center gap-2">
              <span
                className="h-[1px] w-16"
                style={{ background: `linear-gradient(to left, ${pal.gold}, transparent)` }}
              />
              <span className="text-sm" style={{ color: pal.gold }}>
                ✦
              </span>
              <span
                className="h-[1px] w-16"
                style={{ background: `linear-gradient(to right, ${pal.gold}, transparent)` }}
              />
            </div>

            {/* 3-Column Details Strip */}
            <div
              className="grid grid-cols-3 items-start divide-x divide-x-reverse py-1 text-[11px] font-bold sm:text-xs"
              style={{ borderColor: `${pal.gold}90` }}
            >
              <div className="px-1.5">
                <div className="mb-1 text-base" aria-hidden="true">
                  📍
                </div>
                <div className="font-extrabold" style={{ color: pal.accent }}>
                  {event.venue_name || (en ? 'Grand Hall' : 'قاعة الحفل')}
                </div>
                {event.venue_address && (
                  <div className="mt-0.5 text-[10px] opacity-85">{event.venue_address}</div>
                )}
              </div>

              <div className="px-1.5">
                <div className="mb-1 text-base" aria-hidden="true">
                  📅
                </div>
                <div className="font-extrabold" style={{ color: pal.accent }}>
                  {dateLine || (en ? 'Save the Date' : 'موعد الحفل')}
                </div>
                {timeLine && (
                  <div className="mt-0.5 text-[10px] opacity-85">
                    {en ? timeLine : `الساعة ${timeLine}`}
                  </div>
                )}
              </div>

              <div className="px-1.5">
                <div className="mb-1 text-base" aria-hidden="true">
                  🤵
                </div>
                <div className="leading-snug" style={{ color: pal.accent }}>
                  {content.dressCode ||
                    (en ? 'Formal Attire Requested' : 'برجاء الالتزام بأناقة الحضور')}
                </div>
              </div>
            </div>

            {event.starts_at && (
              <RoyalCountdownRibbon dateStr={event.starts_at} en={en} palette={pal} />
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={triggerOpen}
                className="mx-auto inline-flex min-w-[240px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 px-8 py-3 text-base font-extrabold text-[#FFF8EB] shadow-[0_10px_24px_rgba(0,0,0,0.35)] transition hover:scale-[1.03] hover:brightness-110 active:scale-95"
                style={{
                  borderColor: pal.gold,
                  background: `linear-gradient(180deg, ${pal.accent} 0%, ${pal.accentDark} 100%)`,
                }}
              >
                <span aria-hidden="true">✉️</span>
                <span>{en ? 'Open Invitation' : 'افتح الدعوة'}</span>
              </button>
            </div>

            <RoyalMusicBar isPlaying={isPlaying} onToggle={onToggleAudio} en={en} palette={pal} />

            <p
              className="mt-4 flex items-center justify-center gap-2 text-xs font-extrabold"
              style={{ color: pal.accent }}
            >
              <span className="h-[1px] w-8" style={{ backgroundColor: `${pal.gold}aa` }} />
              <span>
                {content.closingText ||
                  (en ? 'Your presence is the secret of our joy ♥' : 'وجودكم .. سر سعادتنا ♥')}
              </span>
              <span className="h-[1px] w-8" style={{ backgroundColor: `${pal.gold}aa` }} />
            </p>
          </div>

          <img
            src="/royal-card/corner-roses-bl.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 z-0 w-24 opacity-90 mix-blend-multiply sm:w-28"
          />
          <img
            src="/royal-card/corner-roses-br.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 z-0 w-24 opacity-90 mix-blend-multiply sm:w-28"
          />
        </div>
      </div>
    </div>
  );
}
