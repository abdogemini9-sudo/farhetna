import type { DomainModuleDescriptor } from '../types';

export const SHARING_MODULE: DomainModuleDescriptor = {
  key: 'sharing',
  nameAr: 'المشاركة والتصدير',
  nameEn: 'Sharing',
  phase: 'Phase 2',
  roles: ['customer', 'operator', 'reseller'],
  responsibilityAr: 'روابط مشاركة واتساب بمعاينات Open Graph، وتوليد بطاقات الصور واستيكرات QR.',
};

export { buildGuestInviteUrl, buildWhatsAppShareUrl, generateQrDataUrl } from './service';
export {
  generateCelebrationSoundWav,
  generateCoupleCardPng,
  generateInvitationQrCardPng,
  generateWeddingStoryVideo,
  generateWhatsAppStickerAssets,
  generateWhatsAppStickerPng,
  playCelebrationSound,
  SOUND_EFFECT_LABELS,
  STICKER_PHRASES,
  type StoryVideoResult,
  type WhatsAppStickerAssets,
} from './cardGenerator';
