import { useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import type { AppRole } from '@/lib/supabase';
import {
  getPlatformOverview,
  listAllProfiles,
  listAuditLogs,
  updateUserRole,
  type AuditLogRow,
  type PlatformOverview,
  type ProfileRow,
} from '@/modules/admin';
import { useAuth } from '@/modules/auth';

export const Route = createFileRoute('/admin')({
  component: AdminPortalPage,
});

const ROLES: AppRole[] = ['customer', 'operator', 'reseller', 'admin'];

function AdminPortalPage() {
  const { user, profile, loading: authLoading, configured } = useAuth();
  const [overview, setOverview] = useState<PlatformOverview | null>(null);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = profile?.role === 'admin';

  const loadAdmin = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    const [ovRes, profRes, logRes] = await Promise.all([
      getPlatformOverview(),
      listAllProfiles(),
      listAuditLogs(),
    ]);
    const err = ovRes.error ?? profRes.error ?? logRes.error;
    if (err) setError(err);
    setOverview(ovRes.data);
    setProfiles(profRes.data);
    setLogs(logRes.data);
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdmin();
    }
  }, [isAdmin, loadAdmin]);

  if (!configured) {
    return (
      <EmptyState
        title="بوابة الإدارة بانتظار ربط Supabase"
        description="أضف بيانات Supabase وطبق الترحيلات ثم عيّن حساباً بدور admin."
      />
    );
  }

  if (authLoading || loading) return <LoadingState label="جارٍ تحميل بوابة الإدارة..." />;

  if (!user || !isAdmin) {
    return (
      <EmptyState
        title="صلاحية مقتصرة على مديري المنصة (Admin)"
        description="هذه البوابة محمية عبر PostgreSQL RLS وRBAC. سجّل الدخول بحساب يمتلك دور admin."
        action={
          <Link to="/dashboard">
            <Button variant="secondary">العودة إلى لوحة التحكم</Button>
          </Link>
        }
      />
    );
  }

  async function handleRoleChange(userId: string, nextRole: AppRole) {
    const res = await updateUserRole(userId, nextRole);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAdmin();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <StatusBadge tone="brand">Admin Portal • RBAC</StatusBadge>
          <h1 className="mt-2 text-2xl font-extrabold text-brand-900">لوحة إدارة منصة فرحتنا</h1>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void loadAdmin()}>
          تحديث
        </Button>
      </header>

      {error && <ErrorState message={error} onRetry={() => void loadAdmin()} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'إجمالي المستخدمين', value: overview?.total_users ?? 0 },
          { label: 'إجمالي المناسبات', value: overview?.total_events ?? 0 },
          { label: 'الدعوات المنشورة', value: overview?.published_invitations ?? 0 },
          { label: 'المدفوعات المعلقة', value: overview?.pending_payments ?? 0 },
        ].map((k) => (
          <Card key={k.label}>
            <p className="text-xs font-bold text-stone-500">{k.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-brand-900">{k.value}</p>
          </Card>
        ))}
      </div>

      <Card title={`إدارة الأدوار والمستخدمين (${profiles.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs text-stone-500">
                <th className="py-2 text-start">الاسم</th>
                <th className="py-2 text-start">الدور الحالي</th>
                <th className="py-2 text-start">تحديث الدور</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p.id} className="border-b border-stone-100">
                  <td className="py-3 font-bold text-brand-900">
                    {p.full_name || p.id.slice(0, 8)}
                  </td>
                  <td className="py-3">
                    <StatusBadge tone="neutral">{p.role}</StatusBadge>
                  </td>
                  <td className="py-3">
                    <select
                      aria-label="تغيير الدور"
                      value={p.role}
                      onChange={(e) => void handleRoleChange(p.id, e.target.value as AppRole)}
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title={`سجل التدقيق الأمني (${logs.length})`}>
        {logs.length === 0 ? (
          <EmptyState
            title="لا توجد أحداث مسجلة بعد"
            description="تُسجّل هنا التغييرات الإدارية والمالية."
          />
        ) : (
          <ul className="space-y-2 text-xs">
            {logs.map((l) => (
              <li
                key={l.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ivory-50 px-3 py-2"
              >
                <span className="font-bold text-brand-900">{l.action}</span>
                <span className="text-stone-500">{l.target_type}</span>
                <time className="text-stone-500">
                  {new Date(l.created_at).toLocaleString('ar-EG')}
                </time>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
