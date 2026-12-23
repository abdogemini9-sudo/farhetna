import QRCode from 'qrcode';
import type { CelebrationSound } from '@/modules/invitations';

export const STICKER_PHRASES = [
  'ألف مبروك ♥',
  'زغروطة للفرح 🎊',
  'لولولولي 🎶',
  'فرحتنا كملت ✨',
  'افتح الدعوة 💌',
  'عقبال عندكم 🤍',
] as const;

export const SOUND_EFFECT_LABELS: Record<CelebrationSound, string> = {
  zaghroota: 'نغمة زغروطة وفرحة مصرية 🎶',
  mabrouk: 'نغمة ألف مبروك احتفالية 🎉',
  wedding_chime: 'نغمة زفاف كلاسيكية هادئة 🎻',
  none: 'بدون صوت',
};

/**
 * Plays a lightweight, zero-dependency Web Audio celebratory motif on user gesture
 * (works on iOS Safari, Android Chrome, and Desktop without external MP3 failures).
 */
export function playCelebrationSound(sound?: CelebrationSound) {
  if (!sound || sound === 'none' || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (sound === 'zaghroota') {
      // Joyful ululation-inspired rapid melodic trill + festive chord
      const notes = [880, 1046, 987, 1174, 1046, 1174, 1318, 1174, 1318, 1568];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.075);
        gain.gain.setValueAtTime(0.001, now + i * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.075 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.075);
        osc.stop(now + i * 0.075 + 0.1);
      });
    } else if (sound === 'mabrouk') {
      // Bright fanfare arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.001, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.2, now + i * 0.12 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.38);
      });
    } else {
      // Soft classical harp-like wedding chime
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.18);
        gain.gain.setValueAtTime(0.001, now + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.18 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.18);
        osc.stop(now + i * 0.18 + 0.7);
      });
    }
  } catch {
    // Audio blocked by browser policy
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Generates a 1080x1440 luxury portrait Couple Invitation Card PNG
 * ready for WhatsApp & Instagram Stories with optional couple photo & QR code.
 */
export async function generateCoupleCardPng(opts: {
  coupleTitle: string;
  eventLabel: string;
  dateText?: string;
  venueText?: string;
  inviteUrl: string;
  photoUrl?: string;
  accent?: string;
  surface?: string;
  gold?: string;
  namesEn?: boolean;
}): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;
  const ctx = canvas.getContext('2d')!;

  const accent = opts.accent || '#511419';
  const surface = opts.surface || '#FFF7EB';
  const gold = opts.gold || '#C89F5C';

  // Deep velvet outer backdrop
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1080, 1440);

  // Arched cream parchment sheet
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(90, 420);
  ctx.arc(540, 420, 450, Math.PI, 0, false);
  ctx.lineTo(990, 1340);
  ctx.quadraticCurveTo(990, 1370, 960, 1370);
  ctx.lineTo(120, 1370);
  ctx.quadraticCurveTo(90, 1370, 90, 1340);
  ctx.closePath();
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = gold;
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';

  // Top label
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px Cairo, sans-serif';
  ctx.fillText(opts.eventLabel || 'دعوة زفاف', 540, 210);

  // Couple Photo Circle OR Gold Wax Monogram
  if (opts.photoUrl) {
    try {
      const img = await loadImage(opts.photoUrl);
      ctx.save();
      ctx.beginPath();
      ctx.arc(540, 420, 155, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const scale = Math.max(310 / img.width, 310 / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, 540 - w / 2, 420 - h / 2, w, h);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(540, 420, 158, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = gold;
      ctx.stroke();
    } catch {
      // Fallback wax seal if CORS blocks external image
      ctx.beginPath();
      ctx.arc(540, 420, 74, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = 'bold 52px serif';
      ctx.fillText('♥♥', 540, 438);
    }
  } else {
    ctx.beginPath();
    ctx.arc(540, 420, 78, 0, Math.PI * 2);
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = 'bold 54px serif';
    ctx.fillText('♥♥', 540, 440);
  }

  // Couple Names
  ctx.fillStyle = accent;
  ctx.font = opts.namesEn
    ? 'italic bold 82px "Cormorant Garamond", Georgia, serif'
    : 'bold 82px "Aref Ruqaa", Amiri, serif';
  ctx.fillText(opts.coupleTitle, 540, 690);

  // Gold divider
  ctx.fillStyle = gold;
  ctx.fillRect(400, 735, 280, 3);

  // Date & Venue
  ctx.fillStyle = '#3d1518';
  if (opts.dateText) {
    ctx.font = 'bold 34px Cairo, sans-serif';
    ctx.fillText(opts.dateText, 540, 815);
  }
  if (opts.venueText) {
    ctx.font = 'bold 38px Cairo, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(opts.venueText, 540, 885);
  }

  // QR Code Box
  const qrData = await QRCode.toDataURL(opts.inviteUrl, {
    width: 240,
    margin: 1,
    color: { dark: accent, light: '#FFFFFF' },
  });
  const qrImg = await loadImage(qrData);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(420, 955, 240, 240);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(420, 955, 240, 240);
  ctx.drawImage(qrImg, 430, 965, 220, 220);

  ctx.fillStyle = accent;
  ctx.font = 'bold 26px Cairo, sans-serif';
  ctx.fillText('امسح الكود لفتح الدعوة وتأكيد الحضور', 540, 1245);

  ctx.fillStyle = '#6b4e50';
  ctx.font = '24px monospace';
  ctx.fillText(opts.inviteUrl.replace(/^https?:\/\//, ''), 540, 1300);

  return canvas.toDataURL('image/png');
}

/**
 * Generates a 512x512 PNG WhatsApp Sticker medallion with transparent corners,
 * festive Egyptian phrase (e.g. "زغروطة للفرح" / "ألف مبروك"), couple names, and scannable QR.
 */
export async function generateWhatsAppStickerPng(opts: {
  phrase: string;
  coupleTitle: string;
  inviteUrl: string;
  accent?: string;
  gold?: string;
}): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const accent = opts.accent || '#511419';
  const gold = opts.gold || '#C89F5C';

  // Transparent background -> circular luxury medallion sticker
  ctx.beginPath();
  ctx.arc(256, 256, 242, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = gold;
  ctx.stroke();

  // Inner cream ring
  ctx.beginPath();
  ctx.arc(256, 256, 222, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 247, 235, 0.5)';
  ctx.stroke();

  ctx.textAlign = 'center';

  // Top festive phrase pill (e.g. زغروطة للفرح / ألف مبروك)
  ctx.fillStyle = gold;
  ctx.font = 'bold 34px Cairo, sans-serif';
  ctx.fillText(opts.phrase || 'ألف مبروك ♥', 256, 108);

  // Couple Title
  ctx.fillStyle = '#FFF7EB';
  ctx.font = 'bold 42px "Aref Ruqaa", Amiri, Cairo, serif';
  ctx.fillText(opts.coupleTitle, 256, 166);

  // QR Code in center-bottom
  const qrData = await QRCode.toDataURL(opts.inviteUrl, {
    width: 196,
    margin: 1,
    color: { dark: accent, light: '#FFFDF9' },
  });
  const qrImg = await loadImage(qrData);
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(160, 194, 192, 192);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(160, 194, 192, 192);
  ctx.drawImage(qrImg, 168, 202, 176, 176);

  // Bottom callout
  ctx.fillStyle = '#FFF7EB';
  ctx.font = 'bold 22px Cairo, sans-serif';
  ctx.fillText('امسح الكود وافتح الدعوة 💌', 256, 434);

  return canvas.toDataURL('image/png');
}
