import type { DomainModuleDescriptor } from '../types';

export const EVENTS_MODULE: DomainModuleDescriptor = {
  key: 'events',
  nameAr: 'إدارة المناسبات',
  nameEn: 'Events',
  phase: 'Phase 1',
  roles: ['customer', 'operator', 'reseller'],
  responsibilityAr:
    'إدارة بيانات المناسبات (زفاف، خطوبة، كتب كتاب، عيد ميلاد، تخرج) والمواقع والمواعيد.',
};

export {
  createEvent,
  createEventSchema,
  deleteEvent,
  EVENT_CATEGORY_LABELS,
  listMyEvents,
  type CreateEventInput,
  type EventRow,
} from './service';
