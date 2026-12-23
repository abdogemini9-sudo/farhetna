import { useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import { useAuth } from '@/modules/auth';
import { listOperatorInvitations, type OperatorInvitationRow } from '@/modules/operator';

export const Route = createFileRoute('/operator')({
  component: OperatorPortalPage,
});

function OperatorPortalPage() {
  const { user, profile, loading: authLoading, configured } = useAuth();
  const [rows, setRows] = useState<OperatorInvitationRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allowed = profile?.role === 'operator' || profile?.role === 'admin';

  const loadQueue = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError(null);
    const res = await listOperatorInvitations();
    if (res.error) setError(res.error);
    setRows(res.data);
    setLoading(false);
  }, [allowed]);

  useEffect(() => {
    if (allowed) {
      void loadQueue();
    }
  }, [allowed, loadQueue]);

  if (!configured) {
    return (
      <EmptyState
        title="بوابة التشغيل بانتظار ربط Supabase"
        description="اربط Supabase وطبق الترحيلات لمتابعة دعم الدعوات."
      />
    );
  }

  if (authLoading || loading) return <LoadingState label="جارٍ تحميل بوابة التشغيل..." />;

  if (!user || !allowed) {
    return (
      <EmptyState
        title="صلاحية مقتصرة على فريق التشغيل (Operator)"
        description="هذه البوابة مخصصة لدعم العملاء ومراجعة الدعوات عبر دور operator أو admin."
        action={
          <Link to="/dashboard">
            <Button variant="secondary">العودة إلى لوحة التحكم</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <StatusBadge tone="brand">Operator Support Portal</StatusBadge>
          <h1 className="mt-2 text-2xl font-extrabold text-brand-900">
            بوابة عمليات التشغيل والدعم
          </h1>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void loadQueue()}>
          تحديث القائمة
        </Button>
      </header>

      {error && <ErrorState message={error} onRetry={() => void loadQueue()} />}

      <Card title={`قائمة الدعوات للمتابعة (${rows.length})`}>
        {rows.length === 0 ? (
          <EmptyState title="لا توجد دعوات للمراجعة حالياً" description="كل الدعوات مستقرة." />
        ) : (
          <ul className="space-y-2.5 text-sm">
            {rows.map((inv) => (
              <li
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-800/10 bg-ivory-50 px-4 py-3"
              >
                <div>
                  <code dir="ltr" className="font-bold text-brand-900">
                    /i/{inv.slug}
                  </code>
                  <span className="mx-2 text-xs text-stone-500">• القالب: {inv.template_key}</span>
                </div>
                <StatusBadge tone={inv.status === 'published' ? 'success' : 'warning'}>
                  {inv.status}
                </StatusBadge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
