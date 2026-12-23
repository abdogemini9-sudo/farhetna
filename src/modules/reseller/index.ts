import type { DomainModuleDescriptor } from '../types';

export const RESELLER_MODULE: DomainModuleDescriptor = {
  key: 'reseller',
  nameAr: 'بوابة الشركاء والموزعين',
  nameEn: 'Reseller',
  phase: 'Phase 4',
  roles: ['reseller', 'admin'],
  responsibilityAr: 'إدارة قاعات الأفراح ومخططي الحفلات والعملاء التابعين لهم وحصصهم.',
};

export { getMyResellerAccount, type ResellerAccountRow } from './service';
