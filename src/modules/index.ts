import { ADMIN_MODULE } from './admin';
import { AI_STUDIO_MODULE } from './ai-studio';
import { ANALYTICS_MODULE } from './analytics';
import { AUTH_MODULE } from './auth';
import { DASHBOARD_MODULE } from './dashboard';
import { EVENTS_MODULE } from './events';
import { GUESTS_MODULE } from './guests';
import { INVITATIONS_MODULE } from './invitations';
import { OPERATOR_MODULE } from './operator';
import { PAYMENTS_MODULE } from './payments';
import { RESELLER_MODULE } from './reseller';
import { RSVP_MODULE } from './rsvp';
import { SHARING_MODULE } from './sharing';
import type { DomainModuleDescriptor } from './types';

export const FARHETNA_MODULES: readonly DomainModuleDescriptor[] = [
  AUTH_MODULE,
  DASHBOARD_MODULE,
  EVENTS_MODULE,
  INVITATIONS_MODULE,
  GUESTS_MODULE,
  RSVP_MODULE,
  ANALYTICS_MODULE,
  SHARING_MODULE,
  AI_STUDIO_MODULE,
  PAYMENTS_MODULE,
  ADMIN_MODULE,
  OPERATOR_MODULE,
  RESELLER_MODULE,
] as const;

export type { DomainModuleDescriptor, ModuleKey } from './types';
