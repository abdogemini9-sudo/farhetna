import type { AppRole } from '@/lib/supabase';

export type ModuleKey =
  | 'auth'
  | 'dashboard'
  | 'events'
  | 'invitations'
  | 'guests'
  | 'rsvp'
  | 'analytics'
  | 'sharing'
  | 'ai-studio'
  | 'payments'
  | 'admin'
  | 'operator'
  | 'reseller';

export interface DomainModuleDescriptor {
  key: ModuleKey;
  nameAr: string;
  nameEn: string;
  phase: 'Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4';
  roles: AppRole[];
  responsibilityAr: string;
}
