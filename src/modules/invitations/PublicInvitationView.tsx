import { type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { EVENT_CATEGORY_LABELS } from '@/modules/events';
import { submitPublicRsvp } from '@/modules/rsvp';
import { playCelebrationSound } from '@/modules/sharing';
import {
  RoyalCountdownRibbon,
  RoyalLanternsEnvelopeCover,
  RoyalMusicBar,
} from './RoyalLanternsCard';
import { getRoyalColorTheme } from './colorThemes';
import type { PublicInvitationPayload } from './service';

interface Props {
  invitation: PublicInvitationPayload;
  guestCode?: string | null;
  demoMode?: boolean;
}

/**
 * Velvet swag drapery + burgundy & ivory rose bouquet rendered at the foot of
 * each arched parchment sheet (Minimalism V3 - Dark Red signature motif).
 */
function VelvetRosesFoot({ accent, gold }: { accent: string; gold: string }) {
  return (
    <div className="pointer-events-none relative mx-auto -mb-2 mt-5 flex w-full max-w-xs flex-col items-center">
      <svg viewBox="0 0 320 68" className="w-full" fill="none" aria-hidden="true">
        <path d="M12 10 Q160 56 308 10 Q160 36 12 10 Z" fill={accent} opacity="0.88" />
        <path
          d="M24 14 Q160 48 296 14"
          stroke={gold}
          strokeWidth="1"
          strokeOpacity="0.65"
          fill="none"
        />
        <ellipse
          cx="114"
          cy="36"
          rx="16"
          ry="5"
          transform="rotate(-18 114 36)"
          fill="#8c7a5b"
          opacity="0.65"
        />
        <ellipse
          cx="206"
          cy="36"
          rx="16"
          ry="5"
          transform="rotate(18 206 36)"
          fill="#8c7a5b"
          opacity="0.65"
        />
        <circle cx="136" cy="38" r="13" fill="#FFF7EB" stroke={gold} strokeWidth="0.9" />
        <circle cx="136" cy="38" r="6" fill="#F2E2CC" />
        <circle cx="184" cy="38" r="13" fill="#FFF7EB" stroke={gold} strokeWidth="0.9" />
        <circle cx="184" cy="38" r="6" fill="#F2E2CC" />
        <circle cx="160" cy="36" r="16" fill={accent} stroke={gold} strokeWidth="1.2" />
        <circle cx="160" cy="36" r="9.5" fill="#6b1d24" />
        <circle cx="160" cy="36" r="4" fill={gold} opacity="0.9" />
      </svg>
    </div>
  );
}

/**
 * Wine-red velvet envelope closed with an embossed antique gold double-heart wax seal.
 */
function WineEnvelopeArtwork({ accent, gold }: { accent: string; gold: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      className="mx-auto w-60 drop-shadow-lg"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M18 128 C28 106, 46 98, 64 106 L58 148 C40 152, 22 146, 18 128 Z"
        fill="#FFF7EB"
        opacity="0.92"
      />
      <path
        d="M262 128 C252 106, 234 98, 216 106 L222 148 C240 152, 258 146, 262 128 Z"
        fill="#FFF7EB"
        opacity="0.92"
      />
      <rect
        x="42"
        y="34"
        width="196"
        height="122"
        rx="10"
        fill={accent}
        stroke={gold}
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />
      <path
        d="M44 38 L140 106 L236 38"
        stroke={gold}
        strokeOpacity="0.65"
        strokeWidth="1.4"
        fill="rgba(0,0,0,0.18)"
      />
      <path
        d="M44 152 L112 96 M236 152 L168 96"
        stroke="rgba(255,247,235,0.22)"
        strokeWidth="1.1"
      />
      <circle cx="140" cy="102" r="22" fill={gold} />
      <circle cx="140" cy="102" r="18" stroke="#FFF7EB" strokeOpacity="0.6" strokeWidth="1" />
      <text x="140" y="108" textAnchor="middle" fill={accent} fontSize="14" fontWeight="bold">
        ♥♥
      </text>
    </svg>
  );
}

/**
 * Isolated 1-second countdown component so ticking never re-renders forms or inputs.
 */
function IsolatedCountdown({ dateStr, en }: { dateStr: string; en: boolean }) {
  const [now, setNow] = useState(() => Date.now());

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
    <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
      <span>
        <strong className="text-lg">{days}</strong> {en ? 'Days' : 'يوم'}
      </span>
      <span>•</span>
      <span>
        <strong className="text-lg">{hours}</strong> {en ? 'Hrs' : 'ساعة'}
      </span>
      <span>•</span>
      <span>
        <strong className="text-lg">{minutes}</strong> {en ? 'Min' : 'دقيقة'}
      </span>
      <span>•</span>
      <span>
        <strong className="text-lg">{seconds}</strong> {en ? 'Sec' : 'ثانية'}
      </span>
    </div>
  );
}

function MiniHeartCalendar({
  dateStr,
  accent,
  en,
}: {
  dateStr: string;
  accent: string;
  en: boolean;
}) {
  const info = useMemo(() => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();
    const firstJs = new Date(year, month, 1).getDay();
    const offset = en ? (firstJs + 6) % 7 : (firstJs + 1) % 7;
    const total = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let i = 1; i <= total; i++) cells.push(i);
    const label = d.toLocaleDateString(en ? 'en-US' : 'ar-EG', { month: 'long', year: 'numeric' });
    return { label, day, cells };
  }, [dateStr, en]);

  if (!info) return null;
  const days = en
    ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
    : ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];

  return (
    <div
      className="mx-auto mt-4 max-w-xs rounded-2xl border bg-[#FFFDF9] p-4 shadow-xs"
      style={{ borderColor: `${accent}30`, color: accent }}
    >
      <div
        className="mb-2 text-lg font-bold"
        style={{ fontFamily: en ? "'Cormorant Garamond', serif" : "'Aref Ruqaa', serif" }}
      >
        {info.label}
      </div>
      <div
        className="mb-2 grid grid-cols-7 border-y py-1.5 text-[11px] font-bold"
        style={{ borderColor: `${accent}26` }}
      >
        {days.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-xs font-semibold">
        {info.cells.map((num, idx) => (
          <div key={idx} className="grid h-8 place-items-center">
            {num !== null &&
              (num === info.day ? (
                <span
                  className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-extrabold text-[#FFF7EB] shadow-xs"
                  style={{ backgroundColor: accent }}
                  title={String(num)}
                >
                  ♥{num}
                </span>
              ) : (
                <span>{num}</span>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Top-level stable InvitationSheet component so React NEVER unmounts inputs on re-render.
 */
function InvitationSheet({
  children,
  layoutStyle,
  accent,
  gold,
  surface,
  fg,
  solid = false,
}: {
  children: ReactNode;
  layoutStyle:
    'royal-lanterns' | 'arched-velvet' | 'solid-cards' | 'arched-minimal' | 'ornate-frame';
  accent: string;
  gold: string;
  surface: string;
  fg: string;
  solid?: boolean;
}) {
  if (layoutStyle === 'royal-lanterns') {
    return (
      <section
        className="relative overflow-hidden rounded-[26px] border-2 px-6 py-8 text-center shadow-[0_14px_38px_rgba(81,20,25,0.16)] sm:px-9"
        style={
          solid
            ? {
                background: 'linear-gradient(180deg, #68101E 0%, #440812 100%)',
                color: '#FFF8EC',
                borderColor: gold,
              }
            : {
                background: 'linear-gradient(180deg, #FFFBF3 0%, #F8E7CF 100%)',
                color: fg,
                borderColor: gold,
              }
        }
      >
        <div
          className="pointer-events-none absolute inset-2 rounded-[20px] border"
          style={{ borderColor: solid ? `${gold}55` : `${gold}70` }}
        />
        <div className="relative z-10">{children}</div>
      </section>
    );
  }

  if (layoutStyle === 'arched-velvet') {
    return (
      <section
        className="relative overflow-hidden rounded-t-[160px] rounded-b-3xl border px-6 pb-4 pt-12 text-center shadow-2xl sm:px-10"
        style={{
          backgroundColor: surface,
          color: fg,
          borderColor: `${gold}80`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-2.5 rounded-t-[150px] rounded-b-2xl border"
          style={{ borderColor: `${accent}30` }}
        />
        <div className="relative z-10">{children}</div>
        <VelvetRosesFoot accent={accent} gold={gold} />
      </section>
    );
  }

  if (layoutStyle === 'arched-minimal') {
    return (
      <section
        className="relative rounded-t-[130px] rounded-b-3xl border px-6 py-10 text-center shadow-sm sm:px-10"
        style={{ backgroundColor: surface, color: fg, borderColor: `${accent}30` }}
      >
        {children}
      </section>
    );
  }

  if (layoutStyle === 'ornate-frame') {
    return (
      <section
        className="relative rounded-2xl border-2 px-6 py-9 text-center shadow-sm sm:px-10"
        style={{
          backgroundColor: surface,
          color: fg,
          borderColor: gold,
          boxShadow: `inset 0 0 0 6px ${surface}, inset 0 0 0 7px ${gold}88`,
        }}
      >
        {children}
      </section>
    );
  }

  return (
    <section
      className="rounded-3xl border px-6 py-9 text-center shadow-md sm:px-10"
      style={
        solid
          ? { backgroundColor: accent, color: '#FFF7EB', borderColor: `${gold}40` }
          : { backgroundColor: surface, color: fg, borderColor: `${accent}26` }
      }
    >
      {children}
    </section>
  );
}

export function PublicInvitationView({ invitation, guestCode, demoMode = false }: Props) {
  const { content, event, template, guest } = invitation;
  const en = content.lang === 'en';
  const namesEn = (content.namesLang ?? content.lang) === 'en';

  const layoutStyle = template.theme.layoutStyle ?? 'solid-cards';
  const isRoyalLanterns = layoutStyle === 'royal-lanterns';
  const isArchedVelvet = layoutStyle === 'arched-velvet';
  const isArchedMinimal = layoutStyle === 'arched-minimal';

  const royalPalette = getRoyalColorTheme(content.colorThemeId);
  const accent = isRoyalLanterns ? royalPalette.accent : (template.theme.accent ?? '#511419');
  const gold = isRoyalLanterns ? royalPalette.gold : (template.theme.gold ?? '#C89F5C');
  const bg = isRoyalLanterns ? royalPalette.cardBottom : (template.theme.bg ?? '#FFF7EB');
  const surface = isRoyalLanterns ? royalPalette.cardTop : (template.theme.surface ?? '#FFFDF9');
  const fg = isRoyalLanterns ? royalPalette.text : (template.theme.fg ?? '#3d1518');

  const coupleFont = namesEn
    ? "'Cormorant Garamond', Georgia, serif"
    : "'Aref Ruqaa', 'Amiri', serif";
  const headingFont = en ? "'Cormorant Garamond', Georgia, serif" : "'Aref Ruqaa', 'Amiri', serif";

  const [opened, setOpened] = useState(content.envelopeEnabled === false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const audioSrc = content.audioUrl || '/sound-sticker/congratulations.mp3?v=2';

  function startAudio() {
    if (content.soundEffect === 'none' && !content.audioUrl) return;
    const el = audioRef.current;
    if (el) {
      el.currentTime = 0;
      el.play()
        .then(() => setAudioPlaying(true))
        .catch(() => {
          playCelebrationSound(content.soundEffect);
        });
    } else {
      playCelebrationSound(content.soundEffect);
    }
  }

  function toggleAudio() {
    const el = audioRef.current;
    if (!el) {
      playCelebrationSound(content.soundEffect);
      return;
    }
    if (audioPlaying) {
      el.pause();
      setAudioPlaying(false);
    } else {
      el.play()
        .then(() => setAudioPlaying(true))
        .catch(() => {
          playCelebrationSound(content.soundEffect);
        });
    }
  }
  const [rsvpName, setRsvpName] = useState(guest?.full_name ?? '');
  const [attending, setAttending] = useState(true);
  const [partySize, setPartySize] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [sendingRsvp, setSendingRsvp] = useState(false);
  const [rsvpNotice, setRsvpNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [wishName, setWishName] = useState(guest?.full_name ?? '');
  const [wishText, setWishText] = useState('');
  const [wishes, setWishes] = useState<{ id: string; name: string; text: string }[]>([
    {
      id: 'w-init',
      name: en ? 'Karim Tarek' : 'كريم طارق',
      text: en
        ? 'Wishing you a lifetime of love, joy, and endless blessings together!'
        : 'بارك الله لكما وبارك عليكما وجمع بينكما في خير ❤️ ألف مليون مبروك!',
    },
  ]);

  const displayGroom = namesEn ? content.groomNameEn || content.groomName : content.groomName;
  const displayBride = namesEn ? content.brideNameEn || content.brideName : content.brideName;
  const hasCouple = Boolean(displayGroom && displayBride);

  const formattedDate = event.starts_at
    ? new Date(event.starts_at).toLocaleString(en ? 'en-US' : 'ar-EG', {
        dateStyle: 'full',
        timeStyle: 'short',
      })
    : null;

  const mapEmbedUrl = useMemo(() => {
    const q = [event.venue_name, event.venue_address].filter(Boolean).join(', ').trim();
    return q
      ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
      : null;
  }, [event.venue_name, event.venue_address]);

  async function handleRsvpSubmit(e: FormEvent) {
    e.preventDefault();
    setSendingRsvp(true);
    setRsvpNotice(null);

    if (demoMode) {
      setSendingRsvp(false);
      setRsvpNotice({
        ok: true,
        text: en
          ? 'RSVP recorded (Demo Mode). Thank you!'
          : 'تم تسجيل ردك بنجاح (وضع المعاينة)! شكراً لك.',
      });
      setRsvpMessage('');
      return;
    }

    const res = await submitPublicRsvp(invitation.slug, {
      guestName: rsvpName,
      attending,
      partySize: attending ? partySize : 0,
      message: rsvpMessage,
      guestCode: guestCode ?? null,
    });
    setSendingRsvp(false);
    if (res.ok) {
      setRsvpNotice({
        ok: true,
        text: en
          ? 'Your RSVP has been saved. Thank you!'
          : 'تم تسجيل ردك بنجاح! شكراً لمشاركتنا فرحتنا.',
      });
      setRsvpMessage('');
    } else {
      setRsvpNotice({
        ok: false,
        text: res.error ?? (en ? 'Could not submit RSVP.' : 'تعذر تسجيل الرد الآن.'),
      });
    }
  }

  function handleWishSubmit(e: FormEvent) {
    e.preventDefault();
    if (wishName.trim().length < 2 || wishText.trim().length < 2) return;
    setWishes((prev) => [
      { id: String(Date.now()), name: wishName.trim(), text: wishText.trim() },
      ...prev,
    ]);
    setWishText('');
  }

  const sheetProps = { layoutStyle, accent, gold, surface, fg };

  return (
    <div
      className="min-h-screen px-4 py-8 sm:py-12"
      style={{
        background: isRoyalLanterns
          ? royalPalette.outerBg
          : isArchedVelvet
            ? `radial-gradient(circle at 50% 10%, #5c161d 0%, ${bg} 55%, #2b070b 100%)`
            : bg,
        color: isArchedVelvet || isRoyalLanterns ? '#FFF7EB' : fg,
      }}
      dir={en ? 'ltr' : 'rtl'}
      lang={en ? 'en' : 'ar'}
    >
      {/* Master Audio Element (Custom uploaded MP3/WAV or Egyptian Zaghroota Master) */}
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="auto"
        playsInline
        onEnded={() => setAudioPlaying(false)}
      />

      {/* Envelope Opening Overlay */}
      {!opened && isRoyalLanterns && (
        <RoyalLanternsEnvelopeCover
          invitation={invitation}
          en={en}
          namesEn={namesEn}
          displayGroom={displayGroom}
          displayBride={displayBride}
          hasCouple={hasCouple}
          coupleFont={coupleFont}
          isPlaying={audioPlaying}
          onToggleAudio={toggleAudio}
          onOpenEnvelope={() => {
            startAudio();
            setOpened(true);
          }}
        />
      )}

      {!opened && !isRoyalLanterns && (
        <div
          className="fixed inset-0 z-50 grid place-items-center p-5"
          style={{ background: `radial-gradient(circle at 50% 30%, ${accent}, #1f0508)` }}
        >
          <div
            className={`w-full max-w-sm px-7 py-10 text-center shadow-2xl ${
              isArchedVelvet || isArchedMinimal ? 'rounded-t-[150px] rounded-b-3xl' : 'rounded-3xl'
            }`}
            style={{ backgroundColor: surface, color: accent, border: `1px solid ${gold}66` }}
          >
            <WineEnvelopeArtwork accent={accent} gold={gold} />

            {guest && (
              <div
                className="mt-3 rounded-xl border px-4 py-2"
                style={{ borderColor: `${accent}30`, backgroundColor: `${accent}0c` }}
              >
                <div className="text-[11px] opacity-80">
                  {guest.greeting || (en ? 'Specially Invited' : 'دعوة خاصة لحضرة')}
                </div>
                <div className="text-base font-extrabold">{guest.full_name}</div>
              </div>
            )}

            <p className="mt-4 text-xs font-bold tracking-widest uppercase opacity-75">
              {en ? 'Cordially Invites You' : EVENT_CATEGORY_LABELS[event.category]}
            </p>

            {hasCouple ? (
              <h1
                className={`mt-2 text-4xl font-bold ${namesEn ? 'italic' : ''}`}
                style={{ fontFamily: coupleFont }}
                dir={namesEn ? 'ltr' : 'rtl'}
              >
                {displayGroom} &amp; {displayBride}
              </h1>
            ) : (
              <h1 className="mt-2 text-3xl font-bold" style={{ fontFamily: headingFont }}>
                {event.title}
              </h1>
            )}

            {formattedDate && (
              <p className="mt-2 text-xs font-semibold opacity-80">{formattedDate}</p>
            )}

            <button
              type="button"
              onClick={() => {
                startAudio();
                setOpened(true);
              }}
              className="mt-6 rounded-full px-9 py-3 text-sm font-bold text-[#FFF7EB] shadow-md transition-transform hover:scale-105"
              style={{ backgroundColor: accent }}
            >
              {en ? 'Open Invitation' : 'افتح الدعوة'}
            </button>
          </div>
        </div>
      )}

      {/* Main Stacked Arched / Royal / Editorial Sheets */}
      <main className="mx-auto max-w-lg space-y-7">
        {/* Persistent Compact Music / Zaghroota Bar when Opened */}
        {opened && (content.soundEffect !== 'none' || Boolean(content.audioUrl)) && (
          <div className="flex justify-center">
            <RoyalMusicBar
              isPlaying={audioPlaying}
              onToggle={toggleAudio}
              en={en}
              compact
              palette={royalPalette}
            />
          </div>
        )}

        {/* Sheet 1: Hero & Couple */}
        <InvitationSheet {...sheetProps}>
          <p
            className="text-xs font-extrabold tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            {content.subtitle ||
              (en ? 'SAVE THE DATE' : isRoyalLanterns ? '♥ دعوة خاصة ♥' : 'احفظوا التاريخ')}
          </p>

          <div className="my-4">
            {content.photoUrl ? (
              <div
                className="mx-auto w-56 overflow-hidden rounded-t-[110px] rounded-b-2xl border-4 bg-white p-1.5 shadow-xl"
                style={{ borderColor: gold }}
              >
                <img
                  src={content.photoUrl}
                  alt={event.title}
                  className="h-64 w-full rounded-t-[100px] rounded-b-xl object-cover"
                />
              </div>
            ) : isRoyalLanterns ? (
              <div
                className="mx-auto overflow-hidden rounded-2xl border-2 shadow-lg"
                style={{ borderColor: gold }}
              >
                <img
                  src="/royal-card/hero-lanterns-couple.webp"
                  alt={event.title}
                  className="block h-auto w-full object-cover"
                />
              </div>
            ) : (
              <WineEnvelopeArtwork accent={accent} gold={gold} />
            )}
          </div>

          {hasCouple ? (
            <div dir={namesEn ? 'ltr' : 'rtl'}>
              <h1
                className={`text-4xl font-bold sm:text-5xl ${namesEn ? 'italic' : ''}`}
                style={{ color: accent, fontFamily: coupleFont }}
              >
                {displayGroom}
              </h1>
              <div className="my-1 font-serif text-2xl italic opacity-60" style={{ color: gold }}>
                {isRoyalLanterns ? '♥' : '&'}
              </div>
              <h1
                className={`text-4xl font-bold sm:text-5xl ${namesEn ? 'italic' : ''}`}
                style={{ color: accent, fontFamily: coupleFont }}
              >
                {displayBride}
              </h1>
            </div>
          ) : (
            <h1 className="text-3xl font-bold" style={{ color: accent, fontFamily: headingFont }}>
              {event.title}
            </h1>
          )}

          {formattedDate && (
            <p className="mt-4 text-sm font-bold opacity-85" style={{ color: fg }}>
              {formattedDate}
            </p>
          )}

          {isRoyalLanterns && content.dressCode && (
            <p className="mt-2 inline-block rounded-full border border-[#C89F5C]/60 bg-[#FFFDF8] px-4 py-1 text-xs font-bold text-[#5A0E19]">
              🤵 {content.dressCode}
            </p>
          )}

          {isRoyalLanterns && event.starts_at && (
            <RoyalCountdownRibbon dateStr={event.starts_at} en={en} palette={royalPalette} />
          )}
        </InvitationSheet>

        {/* Sheet 2: Families & Announcement */}
        {(content.groomParents || content.brideParents || content.message) && (
          <InvitationSheet {...sheetProps} solid>
            <h2 className="text-2xl font-bold" style={{ fontFamily: headingFont }}>
              {en ? 'Ceremony Announcement' : 'إعلان الزفاف'}
            </h2>

            {(content.groomParents || content.brideParents) && (
              <div className="mt-5 grid gap-4 border-y border-current/20 py-4 sm:grid-cols-2">
                {content.groomParents && (
                  <div>
                    <div className="text-xs opacity-75">
                      {en ? "Groom's Family" : 'أسرة العريس'}
                    </div>
                    <div className="mt-1 text-sm font-bold whitespace-pre-line">
                      {content.groomParents}
                    </div>
                  </div>
                )}
                {content.brideParents && (
                  <div>
                    <div className="text-xs opacity-75">
                      {en ? "Bride's Family" : 'أسرة العروس'}
                    </div>
                    <div className="mt-1 text-sm font-bold whitespace-pre-line">
                      {content.brideParents}
                    </div>
                  </div>
                )}
              </div>
            )}

            {content.message && (
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line opacity-90">
                {content.message}
              </p>
            )}
          </InvitationSheet>
        )}

        {/* Sheet 3: Countdown & Monthly Heart Calendar */}
        {event.starts_at && (
          <InvitationSheet {...sheetProps} solid>
            <h2 className="text-2xl font-bold" style={{ fontFamily: headingFont }}>
              {en ? 'The Big Day' : 'موعد الحفل'}
            </h2>
            <IsolatedCountdown dateStr={event.starts_at} en={en} />
            <MiniHeartCalendar dateStr={event.starts_at} accent={accent} en={en} />
          </InvitationSheet>
        )}

        {/* Sheet 4: Venue & Google Map */}
        {(event.venue_name || event.venue_address) && (
          <InvitationSheet {...sheetProps}>
            <h2 className="text-2xl font-bold" style={{ color: accent, fontFamily: headingFont }}>
              {en ? 'Wedding Venue' : 'مكان الحفل'}
            </h2>
            {event.venue_name && (
              <p className="mt-2 text-lg font-extrabold" style={{ color: accent }}>
                {event.venue_name}
              </p>
            )}
            {event.venue_address && (
              <p className="mt-1 text-xs opacity-80">{event.venue_address}</p>
            )}

            {mapEmbedUrl && (
              <div
                className="mt-4 overflow-hidden rounded-2xl border"
                style={{ borderColor: `${accent}30` }}
              >
                <iframe
                  title={event.venue_name || 'Venue Map'}
                  src={mapEmbedUrl}
                  loading="lazy"
                  className="h-52 w-full border-0"
                />
              </div>
            )}

            {event.map_url && (
              <div className="mt-4">
                <a
                  href={event.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-full px-6 py-2.5 text-xs font-bold text-[#FFF7EB] no-underline"
                  style={{ backgroundColor: accent }}
                >
                  {en ? 'Get Directions on Google Maps' : 'احصل على الاتجاهات على الخريطة'}
                </a>
              </div>
            )}
          </InvitationSheet>
        )}

        {/* Sheet 5: RSVP */}
        <InvitationSheet {...sheetProps}>
          <h2 className="text-2xl font-bold" style={{ color: accent, fontFamily: headingFont }}>
            {en ? 'Confirm Attendance' : 'تأكيد الحضور'}
          </h2>
          <p className="mt-1 text-xs opacity-75">
            {en
              ? 'Please RSVP so we can prepare the warmest welcome for you.'
              : 'حضوركم يشرفنا، يرجى تأكيد الحضور لنستقبلكم بأجمل ترحيب.'}
          </p>

          <form onSubmit={(e) => void handleRsvpSubmit(e)} className="mt-5 space-y-3 text-start">
            <input
              type="text"
              required
              minLength={2}
              value={rsvpName}
              onChange={(e) => setRsvpName(e.target.value)}
              placeholder={en ? 'Your full name' : 'الاسم الكامل'}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-stone-900 sm:text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAttending(true)}
                className="rounded-xl border px-3 py-2 text-xs font-bold"
                style={
                  attending
                    ? { borderColor: accent, backgroundColor: `${accent}14`, color: accent }
                    : { borderColor: '#d6d3d1', color: '#57534e' }
                }
              >
                {en ? '✓ Joyfully Accepts' : '✓ سأحضر بإذن الله'}
              </button>
              <button
                type="button"
                onClick={() => setAttending(false)}
                className="rounded-xl border px-3 py-2 text-xs font-bold"
                style={
                  !attending
                    ? { borderColor: accent, backgroundColor: `${accent}14`, color: accent }
                    : { borderColor: '#d6d3d1', color: '#57534e' }
                }
              >
                {en ? '✕ Regretfully Declines' : '✕ أعتذر عن الحضور'}
              </button>
            </div>
            {attending && (
              <input
                type="number"
                min={1}
                max={20}
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value || 1))}
                aria-label={en ? 'Number of guests' : 'عدد الحضور'}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900 sm:text-sm"
              />
            )}
            <textarea
              rows={2}
              value={rsvpMessage}
              onChange={(e) => setRsvpMessage(e.target.value)}
              placeholder={en ? 'Message to the couple (optional)' : 'رسالة للعروسين (اختياري)'}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900 sm:text-sm"
            />
            <button
              type="submit"
              disabled={sendingRsvp}
              className="w-full rounded-full py-3 text-sm font-bold text-[#FFF7EB]"
              style={{ backgroundColor: accent }}
            >
              {sendingRsvp
                ? en
                  ? 'Confirming...'
                  : 'جارٍ التأكيد...'
                : en
                  ? 'Confirm Attendance'
                  : 'تأكيد وإرسال الرد'}
            </button>
            {rsvpNotice && (
              <p
                role="status"
                className={`text-center text-xs font-bold ${
                  rsvpNotice.ok ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {rsvpNotice.text}
              </p>
            )}
          </form>
        </InvitationSheet>

        {/* Sheet 6: Guestbook Wishes */}
        <InvitationSheet {...sheetProps}>
          <h2 className="text-2xl font-bold" style={{ color: accent, fontFamily: headingFont }}>
            {en ? 'Guestbook' : 'دفتر التهاني'}
          </h2>
          <form onSubmit={handleWishSubmit} className="mt-4 space-y-2.5 text-start">
            <input
              type="text"
              required
              value={wishName}
              onChange={(e) => setWishName(e.target.value)}
              placeholder={en ? 'Your name *' : 'اسمك *'}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900 sm:text-sm"
            />
            <textarea
              rows={2}
              required
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder={en ? 'Write your wishes...' : 'اكتب تهنئتك للعروسين...'}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base text-stone-900 sm:text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-full py-2.5 text-xs font-bold text-[#FFF7EB]"
              style={{ backgroundColor: accent }}
            >
              {en ? 'Send Wishes' : 'إرسال التهنئة'}
            </button>
          </form>

          <div className="mt-4 space-y-2.5 text-start">
            {wishes.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border bg-white/90 px-3.5 py-2.5 text-xs text-stone-800"
                style={{ borderColor: `${accent}24` }}
              >
                <strong style={{ color: accent }}>{w.name}</strong>
                <p className="mt-1 leading-relaxed">{w.text}</p>
              </div>
            ))}
          </div>
        </InvitationSheet>

        {/* Footer */}
        <footer className="pb-6 pt-2 text-center text-xs opacity-75">
          <p className="font-semibold">
            {content.closingText ||
              (en
                ? 'Your presence would be the greatest gift we could receive!'
                : 'حضوركم هو أجمل هدية لنا!')}
          </p>
          <p className="mt-2 opacity-70">
            ♥ {en ? 'Crafted with FARHETNA' : 'صُممت عبر منصة فرحتنا'}
          </p>
        </footer>
      </main>
    </div>
  );
}
