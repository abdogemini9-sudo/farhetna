import type { DomainModuleDescriptor } from '../types';

export const OPERATOR_MODULE: DomainModuleDescriptor = {
  key: 'operator',
  nameAr: 'عمليات التشغيل',
  nameEn: 'Operator',
  phase: 'Phase 4',
  roles: ['operator', 'admin'],
  responsibilityAr: 'دعم العملاء، مراجعة المحتوى، ومساعدة المستخدمين في تجهيز الدعوات.',
};

export { listOperatorInvitations, type OperatorInvitationRow } from './service';
