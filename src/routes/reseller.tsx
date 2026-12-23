import { useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import { useAuth } from '@/modules/auth';
import { listMyInvitations, type InvitationRow } from '@/modules/invitations';
import { getMyResellerAccount, type ResellerAccountRow } from '@/modules/reseller';

export const Route = createFileRoute('/reseller')({
  component: ResellerPortalPage,
});

function ResellerPortalPage() {
  const { user, profile, loading: authLoading, configured } = useAuth();
  const [account, setAccount] = useState<ResellerAccountRow | null>(null);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allowed = profile?.role === 'reseller' || profile?.role === 'admin';

  const loadReseller = useCallback(async () => {
    if (!user || !allowed) return;
    setLoading(true);
    setError(null);
    const [accRes, invRes] = await Promise.all([
      getMyResellerAccount(user.id),
      listMyInvitations(),
    ]);
    const err = accRes.error ?? invRes.error;
    if (err) setError(err);
    setAccount(accRes.data);
    setInvitations(invRes.data);
    setLoading(false);
  }, [user, allowed]);

  useEffect(() => {
    if (user && allowed) {
      void loadReseller();
    }
  }, [user, allowed, loadReseller]);

  if (!configured) {
    return (
      <EmptyState
        title="بوابة الشركاء بانتظار ربط Supabase"
        description="اربط Supabase وطبق الترحيلات لتفعيل بوابة القاعات ومنظمي الحفلات."
      />
    );
  }

  if (authLoading || loading) return <LoadingState label="جارٍ تحميل بوابة الشركاء..." />;

  if (!user || !allowed) {
    return (
      <EmptyState
        title="صلاحية مقتصرة على الشركاء والموزعين (Reseller)"
        description="هذه البوابة مخصصة لقاعات الأفراح ومخططي الحفلات المعتمدين بدور reseller."
        action={
          <Link to="/billing">
            <Button variant="secondary">عرض باقة القاعات ومنظمي الحفلات</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <StatusBadge tone="brand">Reseller Partner Portal</StatusBadge>
        <h1 className="text-2xl font-extrabold text-brand-900">
          {account?.business_name || 'بوابة الشركاء والقاعات'}
        </h1>
        <p className="text-sm text-stone-600">
          متابعة الحصة الشهرية وإدارة دعوات عملاء القاعة أو مكتب تنظيم الحفلات.
        </p>
      </header>

      {error && <ErrorState message={error} onRetry={() => void loadReseller()} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-bold text-stone-500">الحصة الشهرية</p>
          <p className="mt-2 text-3xl font-extrabold text-brand-900">
            {account?.monthly_quota ?? 15}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold text-stone-500">الدعوات المُنشأة</p>
          <p className="mt-2 text-3xl font-extrabold text-brand-900">{invitations.length}</p>
        </Card>
        <Card>
          <p className="text-xs font-bold text-stone-500">المدينة</p>
          <p className="mt-2 text-2xl font-extrabold text-brand-900">
            {account?.city ?? 'القاهرة'}
          </p>
        </Card>
      </div>

      <Card title="إدارة دعوات العملاء">
        <Link to="/dashboard">
          <Button>فتح لوحة إنشاء وإدارة الدعوات</Button>
        </Link>
      </Card>
    </div>
  );
}
