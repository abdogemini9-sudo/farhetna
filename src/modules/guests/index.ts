import type { DomainModuleDescriptor } from '../types';

export const GUESTS_MODULE: DomainModuleDescriptor = {
  key: 'guests',
  nameAr: 'إدارة الضيوف',
  nameEn: 'Guests',
  phase: 'Phase 2',
  roles: ['customer', 'operator', 'reseller'],
  responsibilityAr: 'قوائم المدعوين، التصنيف حسب المجموعات، ورموز الدعوة الشخصية الفريدة.',
};

export {
  buildGuestsCsv,
  createGuest,
  createGuestSchema,
  deleteGuest,
  GUEST_GROUPS,
  listGuestsByInvitation,
  type CreateGuestInput,
  type GuestRow,
} from './service';
