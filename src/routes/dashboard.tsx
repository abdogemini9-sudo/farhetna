import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import type { EventCategoryKey } from '@/lib/supabase';
import { useAuth } from '@/modules/auth';
import {
  createEvent,
  deleteEvent,
  EVENT_CATEGORY_LABELS,
  listMyEvents,
  type EventRow,
} from '@/modules/events';
import {
  createInvitation,
  listActiveTemplates,
  listMyInvitations,
  sanitizeSlug,
  sanitizeSlugInput,
  updateInvitationStatus,
  updateInvitationTemplate,
  type InvitationRow,
  type TemplateRow,
} from '@/modules/invitations';

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const { user, profile, loading: authLoading, configured } = useAuth();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create Event form state
  const [category, setCategory] = useState<EventCategoryKey>('wedding');
  const [eventTitle, setEventTitle] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [savingEvent, setSavingEvent] = useState(false);

  // Create Invitation form state
  const [selectedEventId, setSelectedEventId] = useState('');
  const [slug, setSlug] = useState('');
  const [templateKey, setTemplateKey] = useState('minimalism-v3-dark-red');
  const [invLang, setInvLang] = useState<'ar' | 'en'>('ar');
  const [namesLang, setNamesLang] = useState<'ar' | 'en'>('ar');
  const [groomName, setGroomName] = useState('');
  const [brideName, setBrideName] = useState('');
  const [message, setMessage] = useState('');
  const [savingInv, setSavingInv] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    setError(null);
    const [evRes, invRes, tplRes] = await Promise.all([
      listMyEvents(),
      listMyInvitations(),
      listActiveTemplates(),
    ]);

    const firstErr = evRes.error ?? invRes.error ?? tplRes.error;
    if (firstErr) setError(firstErr);

    setEvents(evRes.data);
    setInvitations(invRes.data);
    setTemplates(tplRes.data);
    if (evRes.data[0]) {
      setSelectedEventId((prev) => prev || evRes.data[0]!.id);
    }
    if (tplRes.data[0]) {
      setTemplateKey((prev) => prev || tplRes.data[0]!.key);
    }
    setLoadingData(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadAll();
    }
  }, [user, loadAll]);

  if (!configured) {
    return (
      <EmptyState
        title="لوحة التحكم بانتظار ربط Supabase"
        description="أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env وطبق ملف supabase/migrations/0001_phase1_core_schema.sql لبدء إدارة المناسبات والدعوات."
        action={
          <Link to="/status">
            <Button variant="secondary">عرض حالة الاتصال</Button>
          </Link>
        }
      />
    );
  }

  if (authLoading) {
    return <LoadingState label="جارٍ التحقق من الجلسة..." />;
  }

  if (!user) {
    return (
      <EmptyState
        title="يرجى تسجيل الدخول للمتابعة"
        description="لوحة تحكم العملاء محمية عبر Supabase Auth وPostgreSQL RLS."
        action={
          <Link to="/login">
            <Button>تسجيل الدخول / إنشاء حساب</Button>
          </Link>
        }
      />
    );
  }

  async function handleCreateEvent(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingEvent(true);
    setError(null);
    const res = await createEvent(user.id, {
      category,
      title: eventTitle,
      startsAt,
      venueName,
      venueAddress,
      mapUrl: '',
    });
    setSavingEvent(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setEventTitle('');
    setStartsAt('');
    setVenueName('');
    setVenueAddress('');
    if (res.data) setSelectedEventId(res.data.id);
    await loadAll();
  }

  async function handleCreateInvitation(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingInv(true);
    setError(null);
    const res = await createInvitation(user.id, {
      eventId: selectedEventId,
      slug,
      templateKey,
      lang: invLang,
      namesLang,
      groomName,
      brideName,
      message,
      envelopeEnabled: true,
    });
    setSavingInv(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSlug('');
    setGroomName('');
    setBrideName('');
    setMessage('');
    await loadAll();
  }

  async function handleSwitchTemplate(invId: string, nextTemplateKey: string) {
    const res = await updateInvitationTemplate(invId, nextTemplateKey);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  async function handleTogglePublish(inv: InvitationRow) {
    const nextStatus = inv.status === 'published' ? 'draft' : 'published';
    const res = await updateInvitationStatus(inv.id, nextStatus);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  async function handleDeleteEvent(id: string) {
    const res = await deleteEvent(id);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <StatusBadge tone="brand">{`الدور: ${profile?.role ?? 'customer'}`}</StatusBadge>
          <h1 className="mt-2 text-2xl font-extrabold text-brand-900 sm:text-3xl">
            أهلاً {profile?.full_name || user.email}
          </h1>
          <p className="text-sm text-stone-600">
            إدارة المناسبات والدعوات الرقمية المرتبطة بحسابك (Phase 1 MVP).
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void loadAll()}>
          تحديث البيانات
        </Button>
      </header>

      {error && <ErrorState message={error} onRetry={() => void loadAll()} />}

      {loadingData ? (
        <LoadingState label="جارٍ تحميل المناسبات والدعوات..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Create Event Card */}
          <Card title="1. إنشاء مناسبة جديدة" subtitle="زفاف، خطوبة، كتب كتاب، تخرج أو عيد ميلاد.">
            <form onSubmit={(e) => void handleCreateEvent(e)} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    نوع المناسبة
                  </label>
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
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    موعد المناسبة
                  </label>
                  <input
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  عنوان المناسبة
                </label>
                <input
                  type="text"
                  required
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="مثال: حفل زفاف أحمد وحسناء"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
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
              </div>

              <Button type="submit" disabled={savingEvent}>
                {savingEvent ? 'جارٍ الحفظ...' : 'حفظ المناسبة'}
              </Button>
            </form>
          </Card>

          {/* Create Invitation Card */}
          <Card title="2. إنشاء دعوة رقمية" subtitle="اختر المناسبة والقالب ورابط الدعوة الفريد.">
            {events.length === 0 ? (
              <EmptyState
                title="أنشئ مناسبة أولاً"
                description="أضف مناسبة من النموذج المجاور ثم أنشئ لها دعوة رقمية بضغطة واحدة."
              />
            ) : (
              <form onSubmit={(e) => void handleCreateInvitation(e)} className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">المناسبة</label>
                    <select
                      value={selectedEventId}
                      onChange={(e) => setSelectedEventId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                    >
                      {events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title}
                        </option>
                      ))}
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

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    رابط الدعوة (إنجليزي فقط — مثال: ahmed-hasnaa)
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
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-mono"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      لغة الدعوة
                    </label>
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
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      {namesLang === 'en' ? 'اسم العريس بالإنجليزية' : 'اسم العريس (اختياري)'}
                    </label>
                    <input
                      type="text"
                      dir={namesLang === 'en' ? 'ltr' : 'rtl'}
                      value={groomName}
                      onChange={(e) => setGroomName(e.target.value)}
                      placeholder={namesLang === 'en' ? 'Ahmed' : 'أحمد'}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      {namesLang === 'en' ? 'اسم العروس بالإنجليزية' : 'اسم العروس (اختياري)'}
                    </label>
                    <input
                      type="text"
                      dir={namesLang === 'en' ? 'ltr' : 'rtl'}
                      value={brideName}
                      onChange={(e) => setBrideName(e.target.value)}
                      placeholder={namesLang === 'en' ? 'Hasnaa' : 'حسناء'}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    رسالة الدعوة
                  </label>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="يسعدنا ويشرفنا دعوتكم لحضور حفل زفافنا..."
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <Button type="submit" disabled={savingInv}>
                  {savingInv ? 'جارٍ الإنشاء...' : 'إنشاء الدعوة كمسودة'}
                </Button>
              </form>
            )}
          </Card>

          {/* Events List */}
          <Card title={`مناسباتي (${events.length})`}>
            {events.length === 0 ? (
              <EmptyState
                title="لا توجد مناسبات بعد"
                description="ابدأ بإنشاء أول مناسبة لك من النموذج بالأعلى."
              />
            ) : (
              <ul className="space-y-3">
                {events.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-brand-800/10 bg-ivory-50 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-brand-900">{ev.title}</p>
                      <p className="text-xs text-stone-600">
                        {EVENT_CATEGORY_LABELS[ev.category]}
                        {ev.venue_name ? ` • ${ev.venue_name}` : ''}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-700 hover:bg-rose-50"
                      onClick={() => void handleDeleteEvent(ev.id)}
                    >
                      حذف
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Invitations List */}
          <Card title={`دعواتي (${invitations.length})`}>
            {invitations.length === 0 ? (
              <EmptyState
                title="لا توجد دعوات بعد"
                description="بعد إنشاء مناسبة، أنشئ لها دعوة وانشرها للحصول على رابط عام SSR."
              />
            ) : (
              <ul className="space-y-3">
                {invitations.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-800/10 bg-ivory-50 px-4 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <code dir="ltr" className="text-xs font-bold text-brand-900">
                          /i/{inv.slug}
                        </code>
                        <StatusBadge tone={inv.status === 'published' ? 'success' : 'warning'}>
                          {inv.status === 'published' ? 'منشورة' : 'مسودة'}
                        </StatusBadge>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <label className="text-[11px] font-bold text-stone-500">القالب:</label>
                        <select
                          aria-label="تبديل القالب"
                          value={inv.template_key}
                          onChange={(e) => void handleSwitchTemplate(inv.id, e.target.value)}
                          className="rounded-lg border border-brand-800/20 bg-white px-2 py-1 text-xs font-bold text-brand-900"
                        >
                          {templates.map((t) => (
                            <option key={t.key} value={t.key}>
                              {t.name_ar}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link to="/invitations/$id" params={{ id: inv.id }}>
                        <Button variant="secondary" size="sm">
                          الضيوف والتحليلات
                        </Button>
                      </Link>
                      {inv.status === 'published' && (
                        <Link to="/i/$slug" params={{ slug: inv.slug }}>
                          <Button variant="secondary" size="sm">
                            فتح الدعوة
                          </Button>
                        </Link>
                      )}
                      <Button size="sm" onClick={() => void handleTogglePublish(inv)}>
                        {inv.status === 'published' ? 'إيقاف النشر' : 'نشر الآن'}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
