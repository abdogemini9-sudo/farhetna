import type { DomainModuleDescriptor } from '../types';

export const PAYMENTS_MODULE: DomainModuleDescriptor = {
  key: 'payments',
  nameAr: 'المدفوعات والاشتراكات',
  nameEn: 'Payments',
  phase: 'Phase 3',
  roles: ['customer', 'reseller', 'admin'],
  responsibilityAr: 'إدارة الباقات، الفواتير، وبوابات الدفع المصرية بشكل آمن عبر السيرفر فقط.',
};

export {
  createPendingPaymentRequest,
  getMySubscription,
  listActivePlans,
  listMyPayments,
  type PaymentRow,
  type PlanRow,
  type SubscriptionRow,
} from './service';
