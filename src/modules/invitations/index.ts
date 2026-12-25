import type { DomainModuleDescriptor } from '../types';

export const INVITATIONS_MODULE: DomainModuleDescriptor = {
  key: 'invitations',
  nameAr: 'محرر الدعوات والقوالب',
  nameEn: 'Invitations',
  phase: 'Phase 1',
  roles: ['customer', 'operator', 'reseller'],
  responsibilityAr:
    'بناء الدعوات، القوالب القابلة لإعادة الاستخدام، والصفحات العامة للدعوات عبر SSR.',
};

export { PublicInvitationView } from './PublicInvitationView';
export { getRoyalColorTheme, ROYAL_COLOR_THEMES, type RoyalColorTheme } from './colorThemes';
export {
  createInvitation,
  createInvitationSchema,
  getInvitationById,
  getPublicInvitationBySlug,
  listActiveTemplates,
  listMyInvitations,
  sanitizeSlug,
  sanitizeSlugInput,
  updateInvitationStatus,
  updateInvitationTemplate,
  uploadCouplePhoto,
  uploadInvitationAudio,
  type CelebrationSound,
  type CreateInvitationInput,
  type InvitationContent,
  type InvitationRow,
  type PublicInvitationPayload,
  type TemplateRow,
  type TemplateTheme,
} from './service';
