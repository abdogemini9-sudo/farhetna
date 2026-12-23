import type { DomainModuleDescriptor } from '../types';

export const AI_STUDIO_MODULE: DomainModuleDescriptor = {
  key: 'ai-studio',
  nameAr: 'استوديو الذكاء الاصطناعي',
  nameEn: 'AI Studio',
  phase: 'Phase 3',
  roles: ['customer', 'reseller'],
  responsibilityAr: 'توليد نصوص الدعوات والصور والملصقات والموسيقى عبر Supabase Edge Functions.',
};

export {
  AI_JOB_KIND_LABELS,
  listMyAiJobs,
  submitAiJob,
  submitAiJobSchema,
  type AiJobKind,
  type AiJobRow,
  type SubmitAiJobInput,
} from './service';
