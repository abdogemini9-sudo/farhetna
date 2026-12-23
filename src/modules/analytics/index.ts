import type { DomainModuleDescriptor } from '../types';

export const ANALYTICS_MODULE: DomainModuleDescriptor = {
  key: 'analytics',
  nameAr: 'تحليلات الدعوات',
  nameEn: 'Analytics',
  phase: 'Phase 2',
  roles: ['customer', 'reseller', 'admin'],
  responsibilityAr: 'تتبع المشاهدات، معدل الاستجابة، وتوزيع الأجهزة مع احترام خصوصية الضيوف.',
};

export { getInvitationAnalytics, logPublicView, type InvitationAnalytics } from './service';
