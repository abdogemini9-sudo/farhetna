import type { DomainModuleDescriptor } from '../types';

export const SHARING_MODULE: DomainModuleDescriptor = {
  key: 'sharing',
  nameAr: 'المشاركة والتصدير',
  nameEn: 'Sharing',
  phase: 'Phase 2',
  roles: ['customer', 'operator', 'reseller'],
  responsibilityAr: 'روابط مشاركة واتساب بمعاينات Open Graph، وتوليد ملفات PDF وبطاقات QR.',
};

export { buildGuestInviteUrl, buildWhatsAppShareUrl, generateQrDataUrl } from './service';
