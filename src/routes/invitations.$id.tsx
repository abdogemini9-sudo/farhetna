import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import { getInvitationAnalytics, type InvitationAnalytics } from '@/modules/analytics';
import { useAuth } from '@/modules/auth';
import {
  buildGuestsCsv,
  createGuest,
  deleteGuest,
  GUEST_GROUPS,
  listGuestsByInvitation,
  type GuestRow,
} from '@/modules/guests';
import { getInvitationById, type InvitationRow } from '@/modules/invitations';
import { listRsvpResponses, type RsvpResponseRow } from '@/modules/rsvp';
import { buildGuestInviteUrl, buildWhatsAppShareUrl, generateQrDataUrl } from '@/modules/sharing';

export const Route = createFileRoute('/invitations/$id')({
  component: InvitationWorkspacePage,
});

type WorkspaceTab = 'guests' | 'rsvp' | 'analytics';

function InvitationWorkspacePage() {
  const { id } = Route.useParams();
  const { user, loading: authLoading, configured } = useAuth();

  const [tab, setTab] = useState<WorkspaceTab>('guests');
  const [invitation, setInvitation] = useState<InvitationRow | null>(null);
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [rsvps, setRsvps] = useState<RsvpResponseRow[]>([]);
  const [analytics, setAnalytics] = useState<InvitationAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add Guest form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [guestGroup, setGuestGroup] = useState<string>('الأصدقاء');
  const [greeting, setGreeting] = useState('دعوة خاصة لحضرة');
  const [savingGuest, setSavingGuest] = useState(false);
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    const [invRes, gRes, rRes, aRes] = await Promise.all([
      getInvitationById(id),
      listGuestsByInvitation(id),
      listRsvpResponses(id),
      getInvitationAnalytics(id),
    ]);
    const err = invRes.error ?? gRes.error ?? rRes.error ?? aRes.error;
    if (err) setError(err);
    setInvitation(invRes.data);
    setGuests(gRes.data);
    setRsvps(rRes.data);
    setAnalytics(aRes.data);
    setLoading(false);
  }, [id, user]);

  useEffect(() => {
    if (user) {
      void loadWorkspace();
    }
  }, [user, loadWorkspace]);

  if (!configured) {
    return (
      <EmptyState
        title="بانتظار ربط Supabase"
        description="أضف متغيرات Supabase في ملف .env وتطبيق ترحيلات Phase 1 و Phase 2 لاستخدام مساحة إدارة الضيوف والتحليلات."
      />
    );
  }

  if (authLoading || loading) {
    return <LoadingState label="جارٍ تحميل بيانات الدعوة..." />;
  }

  if (!user) {
    return (
      <EmptyState
        title="يرجى تسجيل الدخول"
        description="هذه الصفحة مخصصة لصاحب الدعوة فقط."
        action={
          <Link to="/login">
            <Button>تسجيل الدخول</Button>
          </Link>
        }
      />
    );
  }

  if (!invitation) {
    return (
      <EmptyState
        title="الدعوة غير موجودة"
        description="تأكد من صلاحية الرابط أو عد إلى لوحة التحكم."
        action={
          <Link to="/dashboard">
            <Button>العودة إلى لوحة التحكم</Button>
          </Link>
        }
      />
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const filteredGuests =
    groupFilter === 'all' ? guests : guests.filter((g) => g.guest_group === groupFilter);

  async function handleAddGuest(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingGuest(true);
    setError(null);
    const res = await createGuest(user.id, id, {
      fullName,
      phone,
      guestGroup,
      greeting,
    });
    setSavingGuest(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setFullName('');
    setPhone('');
    await loadWorkspace();
  }

  async function handleCopyGuestLink(guest: GuestRow) {
    if (!invitation) return;
    const url = buildGuestInviteUrl(origin, invitation.slug, guest.invite_code);
    await navigator.clipboard?.writeText(url);
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  async function handleDownloadQr(guest: GuestRow) {
    if (!invitation) return;
    const url = buildGuestInviteUrl(origin, invitation.slug, guest.invite_code);
    const dataUrl = await generateQrDataUrl(url);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `qr-${invitation.slug}-${guest.invite_code}.png`;
    a.click();
  }

  function handleExportCsv() {
    if (!invitation) return;
    const csv = buildGuestsCsv(guests);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guests-${invitation.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleRemoveGuest(guestId: string) {
    const res = await deleteGuest(guestId);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadWorkspace();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/dashboard" className="text-xs font-bold text-brand-800 no-underline">
            ← العودة إلى لوحة التحكم
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-brand-900">
              إدارة الدعوة: <code dir="ltr">/i/{invitation.slug}</code>
            </h1>
            <StatusBadge tone={invitation.status === 'published' ? 'success' : 'warning'}>
              {invitation.status === 'published' ? 'منشورة' : 'مسودة'}
            </StatusBadge>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {invitation.status === 'published' && (
            <Link to="/i/$slug" params={{ slug: invitation.slug }}>
              <Button variant="secondary" size="sm">
                معاينة الدعوة العامة
              </Button>
            </Link>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            disabled={guests.length === 0}
          >
            تصدير الضيوف CSV
          </Button>
        </div>
      </header>

      {error && <ErrorState message={error} onRetry={() => void loadWorkspace()} />}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-brand-800/10 pb-3">
        {(
          [
            ['guests', `الضيوف والمشاركة (${guests.length})`],
            ['rsvp', `ردود الحضور (${rsvps.length})`],
            ['analytics', 'التحليلات'],
          ] as [WorkspaceTab, string][]
        ).map(([k, label]) => (
          <Button
            key={k}
            variant={tab === k ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setTab(k)}
          >
            {label}
          </Button>
        ))}
      </div>

      {tab === 'guests' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="إضافة ضيف جديد" subtitle="يُولّد النظام رابطاً وكود QR خاصاً بكل ضيف.">
            <form onSubmit={(e) => void handleAddGuest(e)} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">اسم الضيف</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: أ. محمود عبدالله"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  رقم الواتساب (اختياري — مثال: 01001234567)
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01001234567"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">المجموعة</label>
                <select
                  value={guestGroup}
                  onChange={(e) => setGuestGroup(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {GUEST_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  عبارة الترحيب على الظرف
                </label>
                <input
                  type="text"
                  value={greeting}
                  onChange={(e) => setGreeting(e.target.value)}
                  placeholder="دعوة خاصة لحضرة"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <Button type="submit" disabled={savingGuest} className="w-full">
                {savingGuest ? 'جارٍ الإضافة...' : 'إضافة الضيف'}
              </Button>
            </form>
          </Card>

          <Card
            title={`قائمة المدعوين (${filteredGuests.length})`}
            className="lg:col-span-2"
            action={
              <select
                aria-label="تصفية حسب المجموعة"
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="rounded-full border border-brand-800/20 bg-white px-3 py-1 text-xs font-bold text-brand-900"
              >
                <option value="all">كل المجموعات</option>
                {GUEST_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            }
          >
            {filteredGuests.length === 0 ? (
              <EmptyState
                title="لا يوجد ضيوف في هذه القائمة بعد"
                description="أضف ضيوفك من النموذج المجاور للحصول على روابط شخصية ومشاركة مباشرة عبر واتساب وQR."
              />
            ) : (
              <ul className="space-y-3">
                {filteredGuests.map((guest) => {
                  const inviteUrl = buildGuestInviteUrl(origin, invitation.slug, guest.invite_code);
                  const waUrl = buildWhatsAppShareUrl({
                    phone: guest.phone,
                    guestName: guest.full_name,
                    greeting: guest.greeting,
                    inviteUrl,
                  });

                  return (
                    <li
                      key={guest.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-800/10 bg-ivory-50 p-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm text-brand-900">{guest.full_name}</strong>
                          <StatusBadge tone="neutral">{guest.guest_group}</StatusBadge>
                          <StatusBadge
                            tone={
                              guest.rsvp_status === 'attending'
                                ? 'success'
                                : guest.rsvp_status === 'declined'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {guest.rsvp_status === 'attending'
                              ? `سيحضر (${guest.party_size})`
                              : guest.rsvp_status === 'declined'
                                ? 'معتذر'
                                : 'بانتظار الرد'}
                          </StatusBadge>
                        </div>
                        <p className="mt-1 text-xs text-stone-500" dir="ltr">
                          Code: {guest.invite_code}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white no-underline hover:bg-emerald-800"
                        >
                          واتساب
                        </a>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void handleCopyGuestLink(guest)}
                        >
                          {copiedId === guest.id ? 'تم النسخ ✓' : 'نسخ الرابط'}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void handleDownloadQr(guest)}
                        >
                          QR
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-700 hover:bg-rose-50"
                          onClick={() => void handleRemoveGuest(guest.id)}
                        >
                          حذف
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}

      {tab === 'rsvp' && (
        <Card title={`ردود تأكيد الحضور (${rsvps.length})`}>
          {rsvps.length === 0 ? (
            <EmptyState
              title="لا توجد ردود حضور بعد"
              description="بمجرد مشاركة رابط الدعوة مع ضيوفك، ستظهر ردودهم هنا لحظياً."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs text-stone-500">
                    <th className="py-2.5 text-start">الاسم</th>
                    <th className="py-2.5 text-start">الحالة</th>
                    <th className="py-2.5 text-start">عدد الحضور</th>
                    <th className="py-2.5 text-start">الرسالة</th>
                  </tr>
                </thead>
                <tbody>
                  {rsvps.map((r) => (
                    <tr key={r.id} className="border-b border-stone-100">
                      <td className="py-3 font-bold text-brand-900">{r.guest_name}</td>
                      <td className="py-3">
                        <StatusBadge tone={r.attending ? 'success' : 'danger'}>
                          {r.attending ? 'سيحضر' : 'معتذر'}
                        </StatusBadge>
                      </td>
                      <td className="py-3">{r.party_size}</td>
                      <td className="py-3 text-stone-600">{r.message || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'analytics' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'إجمالي المشاهدات', value: analytics?.total_views ?? 0 },
            { label: 'الزوار الفريدون', value: analytics?.unique_visitors ?? 0 },
            { label: 'زيارات الموبايل', value: analytics?.mobile_views ?? 0 },
            { label: 'إجمالي الحضور المتوقع', value: analytics?.expected_attendance ?? 0 },
            { label: 'المؤكدون (RSVP)', value: analytics?.rsvp_confirmed ?? 0 },
            { label: 'المعتذرون', value: analytics?.rsvp_declined ?? 0 },
            { label: 'إجمالي الردود', value: analytics?.rsvp_total ?? 0 },
            { label: 'زيارات الديسكتوب', value: analytics?.desktop_views ?? 0 },
          ].map((kpi) => (
            <Card key={kpi.label}>
              <p className="text-xs font-bold text-stone-500">{kpi.label}</p>
              <p className="mt-2 text-3xl font-extrabold text-brand-900">{kpi.value}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
