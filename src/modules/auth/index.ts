import type { DomainModuleDescriptor } from '../types';

export const AUTH_MODULE: DomainModuleDescriptor = {
  key: 'auth',
  nameAr: 'المصادقة والصلاحيات',
  nameEn: 'Authentication',
  phase: 'Phase 1',
  roles: ['customer', 'operator', 'reseller', 'admin'],
  responsibilityAr: 'تسجيل الدخول، إنشاء الحسابات، جلسات Supabase Auth، وتحديد الأدوار عبر RBAC.',
};
