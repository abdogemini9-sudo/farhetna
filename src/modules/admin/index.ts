import type { DomainModuleDescriptor } from '../types';

export const ADMIN_MODULE: DomainModuleDescriptor = {
  key: 'admin',
  nameAr: 'إدارة المنصة',
  nameEn: 'Admin',
  phase: 'Phase 4',
  roles: ['admin'],
  responsibilityAr: 'إدارة النظام الشاملة، القوالب، الصلاحيات، ومراجعة سجلات التدقيق.',
};

export {
  getPlatformOverview,
  listAllProfiles,
  listAuditLogs,
  updateUserRole,
  type AuditLogRow,
  type PlatformOverview,
  type ProfileRow,
} from './service';
