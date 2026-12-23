import type { DomainModuleDescriptor } from '../types';

export const RSVP_MODULE: DomainModuleDescriptor = {
  key: 'rsvp',
  nameAr: 'تأكيد الحضور',
  nameEn: 'RSVP',
  phase: 'Phase 2',
  roles: ['customer', 'operator', 'reseller'],
  responsibilityAr: 'استقبال ردود الحضور والاعتذار وعدد المرافقين وربطها بالضيف بأمان.',
};

export {
  listRsvpResponses,
  submitPublicRsvp,
  submitRsvpSchema,
  type RsvpResponseRow,
  type SubmitRsvpInput,
} from './service';
