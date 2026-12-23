import { useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { Button, Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import { useAuth } from '@/modules/auth';
import {
  createPendingPaymentRequest,
  getMySubscription,
  listActivePlans,
  listMyPayments,
  type PaymentRow,
  type PlanRow,
  type SubscriptionRow,
} from '@/modules/payments';

export const Route = createFileRoute('/billing')({
  component: BillingPage,
});

function BillingPage() {
  const { user, loading: authLoading, configured } = useAuth();
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionRow | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [submittingPlan, setSubmittingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadBilling = useCallback(async () => {
    setLoading(true);
    setError(null);
    const plansRes = await listActivePlans();
    setPlans(plansRes.data);
    if (plansRes.error) setError(plansRes.error);

    if (user) {
      const [subRes, payRes] = await Promise.all([getMySubscription(user.id), listMyPayments()]);
      setSubscription(subRes.data);
      setPayments(payRes.data);
      const err = subRes.error ?? payRes.error;
      if (err) setError(err);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (configured) {
      void loadBilling();
    }
  }, [configured, loadBilling]);

  async function handleRequestUpgrade(plan: PlanRow) {
    if (!user) return;
    setSubmittingPlan(plan.key);
    setError(null);
    setNotice(null);
    const res = await createPendingPaymentRequest({
      ownerId: user.id,
      planKey: plan.key,
      amountEgp: plan.price_egp,
      provider: 'paymob',
    });
    setSubmittingPlan(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    setNotice(
      `تم تسجيل طلب دفع معلق لباقة "${plan.name_ar}" (${plan.price_egp} ج.م). يتم تفعيل الاشتراك تلقائياً فقط بعد التحقق من الدفع عبر payment-webhook على السيرفر.`,
    );
    await loadBilling();
  }

  if (!configured) {
    return (
      <EmptyState
        title="المدفوعات والاشتراكات بانتظار ربط Supabase"
        description="أضف متغيرات Supabase وطبق الترحيل 0003_phase3_4_billing_ai_roles.sql لعرض الباقات وسجل الفواتير."
      />
    );
  }

  if (authLoading || loading) {
    return <LoadingState label="جارٍ تحميل الباقات والاشتراكات..." />;
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <StatusBadge tone="brand">الباقات والمدفوعات (EGP)</StatusBadge>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">
          الباقات والاشتراكات بالجنيه المصري
        </h1>
        <p className="text-sm text-stone-600">
          تفعيل الاشتراكات يتم بشكل آمن عبر Edge Function (<code dir="ltr">payment-webhook</code>)
          فقط دون أي مدفوعات وهمية من الواجهة.
        </p>
      </header>

      {error && <ErrorState message={error} onRetry={() => void loadBilling()} />}
      {notice && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900"
        >
          {notice}
        </div>
      )}

      {user && (
        <Card title="اشتراكك الحالي">
          {subscription ? (
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-extrabold text-brand-900">الباقة: {subscription.plan_key}</p>
                <p className="text-xs text-stone-600">
                  رصيد الذكاء الاصطناعي المتبقي: {subscription.ai_credits_remaining}
                </p>
              </div>
              <StatusBadge tone={subscription.status === 'active' ? 'success' : 'warning'}>
                {subscription.status}
              </StatusBadge>
            </div>
          ) : (
            <p className="text-sm text-stone-600">
              لا يوجد اشتراك مدفوع نشط حالياً — أنت على الباقة التجريبية المجانية.
            </p>
          )}
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.key}
            title={plan.name_ar}
            subtitle={plan.name_en}
            action={<StatusBadge tone="brand">{`${plan.price_egp} ج.م`}</StatusBadge>}
          >
            <ul className="mb-5 space-y-2 text-xs font-semibold text-stone-700">
              <li>• حتى {plan.max_invitations} دعوة</li>
              <li>• حتى {plan.max_guests_per_invitation} ضيف لكل دعوة</li>
              <li>• {plan.ai_credits} رصيد استوديو الذكاء الاصطناعي</li>
            </ul>

            {user ? (
              <Button
                className="w-full"
                disabled={submittingPlan === plan.key || plan.price_egp === 0}
                onClick={() => void handleRequestUpgrade(plan)}
              >
                {plan.price_egp === 0
                  ? 'الباقة المجانية'
                  : submittingPlan === plan.key
                    ? 'جارٍ إنشاء الطلب...'
                    : 'طلب ترقية الباقة'}
              </Button>
            ) : (
              <Link to="/login">
                <Button variant="secondary" className="w-full">
                  سجل الدخول للترقية
                </Button>
              </Link>
            )}
          </Card>
        ))}
      </div>

      {user && (
        <Card title={`سجل طلبات الدفع (${payments.length})`}>
          {payments.length === 0 ? (
            <EmptyState
              title="لا توجد مدفوعات مسجلة"
              description="ستظهر هنا جميع الفواتير وطلبات الترقية وحالتها الموثقة من السيرفر."
            />
          ) : (
            <ul className="space-y-2.5 text-sm">
              {payments.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-800/10 bg-ivory-50 px-4 py-3"
                >
                  <div>
                    <strong className="text-brand-900">{p.plan_key}</strong>
                    <span className="mx-2 text-stone-500">•</span>
                    <span>{p.amount_egp} ج.م</span>
                    <span className="mx-2 text-stone-500">•</span>
                    <span className="text-xs text-stone-600">{p.provider}</span>
                  </div>
                  <StatusBadge
                    tone={
                      p.status === 'paid' ? 'success' : p.status === 'failed' ? 'danger' : 'warning'
                    }
                  >
                    {p.status}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
