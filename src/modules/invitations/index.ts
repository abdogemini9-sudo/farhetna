import type { DomainModuleDescriptor } from '../types';

export const INVITATIONS_MODULE: DomainModuleDescriptor = {
  key: 'invitations',
  nameAr: 'محرر الدعوات والقوالب',
  nameEn: 'Invitations',
  phase: 'Phase 1',
  roles: ['customer', 'operator', 'reseller'],
  responsibilityAr:
    'بناء الدعوات، القوالب القابلة لإعادة الاستخدام، والصفحات العامة للدعوات عبر SSR.',
};
