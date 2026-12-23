import { type FormEvent, useState } from 'react';
import { EVENT_CATEGORY_LABELS } from '@/modules/events';
import { submitPublicRsvp } from '@/modules/rsvp';
import type { PublicInvitationPayload } from './service';

interface Props {
  invitation: PublicInvitationPayload;
  guestCode?: string | null;
}

export function PublicInvitationView({ invitation, guestCode }: Props) {
  const { content, event, template, guest } = invitation;
  const accent = template.theme.accent ?? '#511419';
  const bg = template.theme.bg ?? '#FFF7EB';
  const fg = template.theme.fg ?? '#3d1518';

  const [opened, setOpened] = useState(content.envelopeEnabled === false);
  const [rsvpName, setRsvpName] = useState(guest?.full_name ?? '');
  const [attending, setAttending] = useState(true);
  const [partySize, setPartySize] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [sendingRsvp, setSendingRsvp] = useState(false);
  const [rsvpNotice, setRsvpNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const hasCouple = Boolean(content.groomName && content.brideName);
  const formattedDate = event.starts_at
    ? new Date(event.starts_at).toLocaleString('ar-EG', {
        dateStyle: 'full',
        timeStyle: 'short',
      })
    : null;

  async function handleRsvpSubmit(e: FormEvent) {
    e.preventDefault();
    setSendingRsvp(true);
    setRsvpNotice(null);
    const res = await submitPublicRsvp(invitation.slug, {
      guestName: rsvpName,
      attending,
      partySize: attending ? partySize : 0,
      message: rsvpMessage,
      guestCode: guestCode ?? null,
    });
    setSendingRsvp(false);
    if (res.ok) {
      setRsvpNotice({ ok: true, text: 'تم تسجيل ردك بنجاح! شكراً لمشاركتنا فرحتنا.' });
      setRsvpMessage('');
    } else {
      setRsvpNotice({ ok: false, text: res.error ?? 'تعذر تسجيل الرد الآن.' });
    }
  }

  return (
    <div
      className="min-h-screen px-4 py-10"
      style={{ backgroundColor: bg, color: fg }}
      dir="rtl"
      lang="ar"
    >
      {!opened && (
        <div
          className="fixed inset-0 z-50 grid place-items-center p-6"
          style={{ background: `radial-gradient(circle at 50% 35%, ${accent}, #220609)` }}
        >
          <div
            className="w-full max-w-sm rounded-3xl px-7 py-10 text-center shadow-2xl"
            style={{ backgroundColor: bg, color: accent }}
          >
            <div
              className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full text-xl text-ivory-50 shadow-md"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            >
              ♥
            </div>

            {guest && (
              <div
                className="mb-4 rounded-xl border px-4 py-2.5"
                style={{ borderColor: `${accent}35`, backgroundColor: `${accent}0f` }}
              >
                <div className="text-xs opacity-80">{guest.greeting || 'دعوة خاصة لحضرة'}</div>
                <div className="mt-0.5 text-lg font-extrabold">{guest.full_name}</div>
              </div>
            )}

            <p className="text-xs font-bold opacity-80">{EVENT_CATEGORY_LABELS[event.category]}</p>
            {hasCouple ? (
              <h1 className="mt-2 font-serif text-4xl font-bold">
                {content.groomName} &amp; {content.brideName}
              </h1>
            ) : (
              <h1 className="mt-2 font-serif text-3xl font-bold">{event.title}</h1>
            )}
            {formattedDate && (
              <p className="mt-3 text-xs font-semibold opacity-80">{formattedDate}</p>
            )}
            <button
              type="button"
              onClick={() => setOpened(true)}
              className="mt-7 rounded-full px-8 py-3 text-sm font-bold text-ivory-50 shadow-md transition-transform hover:scale-105"
              style={{ backgroundColor: accent }}
            >
              افتح الدعوة
            </button>
          </div>
        </div>
      )}

      <article
        className="mx-auto max-w-xl space-y-6 rounded-3xl border px-6 py-10 text-center shadow-sm sm:px-10"
        style={{ backgroundColor: template.theme.surface ?? '#FFFDF9', borderColor: `${accent}28` }}
      >
        <p className="text-xs font-extrabold tracking-widest uppercase" style={{ color: accent }}>
          {content.subtitle || 'احفظوا التاريخ'}
        </p>

        <span
          className="inline-block rounded-full border px-4 py-1 text-xs font-bold"
          style={{ borderColor: `${accent}40`, color: accent }}
        >
          {EVENT_CATEGORY_LABELS[event.category]}
        </span>

        {hasCouple ? (
          <h1 className="font-serif text-4xl font-bold sm:text-5xl" style={{ color: accent }}>
            {content.groomName} &amp; {content.brideName}
          </h1>
        ) : (
          <h1 className="font-serif text-3xl font-bold sm:text-4xl" style={{ color: accent }}>
            {event.title}
          </h1>
        )}

        {(content.groomParents || content.brideParents || content.message) && (
          <section
            className="space-y-4 rounded-2xl px-6 py-7 text-ivory-50 shadow-md"
            style={{ backgroundColor: accent }}
          >
            {(content.groomParents || content.brideParents) && (
              <div className="grid gap-4 border-b border-ivory-100/20 pb-4 sm:grid-cols-2">
                {content.groomParents && (
                  <div>
                    <div className="text-xs opacity-75">أسرة العريس</div>
                    <div className="mt-1 text-sm font-bold whitespace-pre-line">
                      {content.groomParents}
                    </div>
                  </div>
                )}
                {content.brideParents && (
                  <div>
                    <div className="text-xs opacity-75">أسرة العروس</div>
                    <div className="mt-1 text-sm font-bold whitespace-pre-line">
                      {content.brideParents}
                    </div>
                  </div>
                )}
              </div>
            )}
            {content.message && (
              <p className="text-sm leading-relaxed whitespace-pre-line opacity-95">
                {content.message}
              </p>
            )}
          </section>
        )}

        {(formattedDate || event.venue_name || event.venue_address) && (
          <section
            className="space-y-2 rounded-2xl border px-6 py-6"
            style={{ borderColor: `${accent}26` }}
          >
            <h2 className="font-serif text-2xl font-bold" style={{ color: accent }}>
              الموعد والمكان
            </h2>
            {formattedDate && <p className="text-sm font-bold">{formattedDate}</p>}
            {event.venue_name && (
              <p className="text-base font-extrabold" style={{ color: accent }}>
                {event.venue_name}
              </p>
            )}
            {event.venue_address && <p className="text-xs opacity-80">{event.venue_address}</p>}
            {event.map_url && (
              <div className="pt-2">
                <a
                  href={event.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-full px-6 py-2.5 text-xs font-bold text-ivory-50 no-underline"
                  style={{ backgroundColor: accent }}
                >
                  افتح الموقع على خرائط جوجل
                </a>
              </div>
            )}
          </section>
        )}

        {/* Interactive RSVP Section */}
        <section
          className="space-y-4 rounded-2xl border px-6 py-6 text-start"
          style={{ borderColor: `${accent}28`, backgroundColor: '#ffffff' }}
        >
          <div className="text-center">
            <h2 className="font-serif text-2xl font-bold" style={{ color: accent }}>
              تأكيد الحضور
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              حضوركم يشرفنا، يرجى تأكيد الحضور لنستقبلكم بأجمل ترحيب.
            </p>
          </div>

          <form onSubmit={(e) => void handleRsvpSubmit(e)} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">الاسم الكامل</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="اكتب اسمك"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAttending(true)}
                className="rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors"
                style={
                  attending
                    ? { borderColor: accent, backgroundColor: `${accent}12`, color: accent }
                    : { borderColor: '#d6d3d1', color: '#57534e' }
                }
              >
                ✓ سأحضر بإذن الله
              </button>
              <button
                type="button"
                onClick={() => setAttending(false)}
                className="rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors"
                style={
                  !attending
                    ? { borderColor: accent, backgroundColor: `${accent}12`, color: accent }
                    : { borderColor: '#d6d3d1', color: '#57534e' }
                }
              >
                ✕ أعتذر عن الحضور
              </button>
            </div>

            {attending && (
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  عدد الحضور (شامل حضرتك)
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value || 1))}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                رسالة أو تهنئة (اختياري)
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={rsvpMessage}
                onChange={(e) => setRsvpMessage(e.target.value)}
                placeholder="اكتب كلمة جميلة لصاحب المناسبة..."
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={sendingRsvp}
              className="w-full rounded-full py-3 text-sm font-bold text-ivory-50 transition-opacity disabled:opacity-50"
              style={{ backgroundColor: accent }}
            >
              {sendingRsvp ? 'جارٍ التسجيل...' : 'تأكيد وإرسال الرد'}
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
        </section>

        {content.closingText && (
          <p className="pt-2 text-sm font-semibold opacity-85">{content.closingText}</p>
        )}

        <footer className="border-t pt-4 text-xs opacity-60" style={{ borderColor: `${accent}22` }}>
          صُممت عبر منصة فرحتنا (FARHETNA) للدعوات الرقمية
        </footer>
      </article>
    </div>
  );
}
