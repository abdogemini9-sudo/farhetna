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
 * Synthesizes a real downloadable 16-bit PCM WAV audio data URL for the selected
 * celebration sound (zaghroota / mabrouk / wedding_chime) so it can be attached or
 * shared alongside the WhatsApp sticker.
 */
export function generateCelebrationSoundWav(sound: CelebrationSound): string | null {
  if (!sound || sound === 'none') return null;

  const sampleRate = 22050;
  const notes =
    sound === 'zaghroota'
      ? [
          { f: 880, t: 0.0, d: 0.11 },
          { f: 1046.5, t: 0.08, d: 0.11 },
          { f: 987.77, t: 0.16, d: 0.11 },
          { f: 1174.66, t: 0.24, d: 0.11 },
          { f: 1046.5, t: 0.32, d: 0.11 },
          { f: 1174.66, t: 0.4, d: 0.11 },
          { f: 1318.51, t: 0.48, d: 0.11 },
          { f: 1174.66, t: 0.56, d: 0.11 },
          { f: 1318.51, t: 0.64, d: 0.13 },
          { f: 1567.98, t: 0.74, d: 0.38 },
          { f: 1046.5, t: 0.74, d: 0.38 },
          { f: 1318.51, t: 0.74, d: 0.38 },
        ]
      : sound === 'mabrouk'
        ? [
            { f: 523.25, t: 0.0, d: 0.22 },
            { f: 659.25, t: 0.16, d: 0.22 },
            { f: 783.99, t: 0.32, d: 0.24 },
            { f: 1046.5, t: 0.48, d: 0.55 },
            { f: 783.99, t: 0.48, d: 0.55 },
            { f: 659.25, t: 0.48, d: 0.55 },
          ]
        : [
            { f: 440, t: 0.0, d: 0.45 },
            { f: 554.37, t: 0.2, d: 0.45 },
            { f: 659.25, t: 0.4, d: 0.5 },
            { f: 880, t: 0.6, d: 0.7 },
          ];

  const duration = Math.max(...notes.map((n) => n.t + n.d)) + 0.12;
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let sample = 0;
    for (const n of notes) {
      if (t >= n.t && t <= n.t + n.d) {
        const local = t - n.t;
        const env = Math.min(1, local / 0.015) * Math.exp(-3.2 * (local / n.d));
        const vibrato = sound === 'zaghroota' ? 1 + 0.025 * Math.sin(2 * Math.PI * 18 * local) : 1;
        const phase = 2 * Math.PI * n.f * vibrato * local;
        // Blend fundamental + gentle 2nd harmonic for warm festive chime
        sample += env * (0.75 * Math.sin(phase) + 0.25 * Math.sin(phase * 2)) * 0.28;
      }
    }
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.35, -size * 0.55, -size, 0, -size * 0.3);
  ctx.bezierCurveTo(size * 0.55, -size, size, -size * 0.35, 0, size * 0.35);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.28), Math.sin(a + Math.PI / 4) * (r * 0.28));
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a charming luxury illustrated Egyptian Bride & Groom on the sticker canvas.
 */
function drawBrideAndGroom(ctx: CanvasRenderingContext2D, accent: string, gold: string) {
  // === BRIDE (Right side) ===
  const bx = 304;
  const by = 228;

  // Sheer Bridal Veil behind bride
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bx - 36, by - 58);
  ctx.quadraticCurveTo(bx + 70, by - 45, bx + 78, by + 115);
  ctx.quadraticCurveTo(bx + 20, by + 128, bx - 48, by + 112);
  ctx.quadraticCurveTo(bx - 56, by + 20, bx - 36, by - 58);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(200, 159, 92, 0.45)';
  ctx.stroke();
  ctx.restore();

  // Bride Hair back (rich dark espresso)
  ctx.beginPath();
  ctx.arc(bx, by - 36, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#2B1810';
  ctx.fill();

  // Bride Flowing White Wedding Gown
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bx - 24, by + 12);
  ctx.lineTo(bx + 24, by + 12);
  ctx.quadraticCurveTo(bx + 36, by + 48, bx + 64, by + 122);
  ctx.quadraticCurveTo(bx, by + 136, bx - 64, by + 122);
  ctx.quadraticCurveTo(bx - 36, by + 48, bx - 24, by + 12);
  ctx.closePath();
  const gownGrad = ctx.createLinearGradient(bx, by + 10, bx, by + 130);
  gownGrad.addColorStop(0, '#FFFFFF');
  gownGrad.addColorStop(1, '#F6ECE0');
  ctx.fillStyle = gownGrad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = gold;
  ctx.stroke();

  // Gold waist ribbon on gown
  ctx.beginPath();
  ctx.moveTo(bx - 26, by + 48);
  ctx.quadraticCurveTo(bx, by + 56, bx + 26, by + 48);
  ctx.lineWidth = 5;
  ctx.strokeStyle = gold;
  ctx.stroke();
  ctx.restore();

  // Bride Neck
  ctx.fillStyle = '#F5CBA7';
  ctx.fillRect(bx - 8, by - 2, 16, 18);

  // Bride Face
  ctx.beginPath();
  ctx.arc(bx, by - 30, 32, 0, Math.PI * 2);
  ctx.fillStyle = '#FAD7B8';
  ctx.fill();

  // Bride Hair bangs
  ctx.beginPath();
  ctx.arc(bx, by - 40, 33, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fillStyle = '#2B1810';
  ctx.fill();

  // Golden Bridal Tiara Crown
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bx - 22, by - 64);
  ctx.lineTo(bx - 12, by - 82);
  ctx.lineTo(bx - 4, by - 70);
  ctx.lineTo(bx, by - 88);
  ctx.lineTo(bx + 4, by - 70);
  ctx.lineTo(bx + 12, by - 82);
  ctx.lineTo(bx + 22, by - 64);
  ctx.closePath();
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#FFF7EB';
  ctx.stroke();
  ctx.restore();

  // Bride Eyes, Blush & Smile
  ctx.fillStyle = '#2B1810';
  ctx.beginPath();
  ctx.arc(bx - 11, by - 29, 3.3, 0, Math.PI * 2);
  ctx.arc(bx + 11, by - 29, 3.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye highlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(bx - 10, by - 30, 1.2, 0, Math.PI * 2);
  ctx.arc(bx + 12, by - 30, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Rosy cheeks
  ctx.fillStyle = 'rgba(232, 114, 130, 0.42)';
  ctx.beginPath();
  ctx.arc(bx - 18, by - 21, 5.5, 0, Math.PI * 2);
  ctx.arc(bx + 18, by - 21, 5.5, 0, Math.PI * 2);
  ctx.fill();
  // Sweet smile
  ctx.beginPath();
  ctx.arc(bx, by - 21, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#8F2936';
  ctx.stroke();

  // Bride Rose Bouquet
  const roses = [
    { dx: -12, dy: 58, c: accent },
    { dx: 0, dy: 53, c: '#C0394B' },
    { dx: 12, dy: 58, c: accent },
    { dx: -6, dy: 66, c: '#FFF0F2' },
    { dx: 7, dy: 66, c: '#E57A88' },
  ];
  // Green leaves behind bouquet
  ctx.fillStyle = '#3B6E4C';
  ctx.beginPath();
  ctx.ellipse(bx - 16, by + 64, 10, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(bx + 16, by + 64, 10, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  for (const r of roses) {
    ctx.beginPath();
    ctx.arc(bx + r.dx, by + r.dy, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = r.c;
    ctx.fill();
  }

  // === GROOM (Left side) ===
  const gx = 206;
  const gy = 222;

  // Groom Tuxedo Body
  ctx.save();
  drawRoundedRect(ctx, gx - 38, gy + 12, 76, 114, 24);
  ctx.fillStyle = '#1C1B22';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#383642';
  ctx.stroke();

  // White Shirt V-neck
  ctx.beginPath();
  ctx.moveTo(gx - 15, gy + 12);
  ctx.lineTo(gx + 15, gy + 12);
  ctx.lineTo(gx, gy + 56);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Tuxedo Lapels
  ctx.beginPath();
  ctx.moveTo(gx - 15, gy + 12);
  ctx.lineTo(gx - 26, gy + 36);
  ctx.lineTo(gx, gy + 56);
  ctx.closePath();
  ctx.fillStyle = '#2E2C36';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(gx + 15, gy + 12);
  ctx.lineTo(gx + 26, gy + 36);
  ctx.lineTo(gx, gy + 56);
  ctx.closePath();
  ctx.fillStyle = '#2E2C36';
  ctx.fill();

  // Burgundy & Gold Bowtie
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(gx, gy + 24);
  ctx.lineTo(gx - 13, gy + 17);
  ctx.lineTo(gx - 13, gy + 31);
  ctx.closePath();
  ctx.moveTo(gx, gy + 24);
  ctx.lineTo(gx + 13, gy + 17);
  ctx.lineTo(gx + 13, gy + 31);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx, gy + 24, 3.8, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();

  // Boutonniere Rose on Tuxedo
  ctx.beginPath();
  ctx.arc(gx - 18, gy + 45, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#C0394B';
  ctx.fill();
  ctx.restore();

  // Groom Neck
  ctx.fillStyle = '#E8B892';
  ctx.fillRect(gx - 9, gy - 4, 18, 18);

  // Groom Face
  ctx.beginPath();
  ctx.arc(gx, gy - 32, 33, 0, Math.PI * 2);
  ctx.fillStyle = '#F2C6A0';
  ctx.fill();

  // Groom Hair (stylish sculpted hair)
  ctx.beginPath();
  ctx.arc(gx, gy - 42, 34, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(gx + 16, gy - 60, gx - 10, gy - 68);
  ctx.closePath();
  ctx.fillStyle = '#1E1410';
  ctx.fill();

  // Groom Eyes, Blush & Smile
  ctx.fillStyle = '#1E1410';
  ctx.beginPath();
  ctx.arc(gx - 11, gy - 31, 3.3, 0, Math.PI * 2);
  ctx.arc(gx + 11, gy - 31, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(gx - 10, gy - 32, 1.2, 0, Math.PI * 2);
  ctx.arc(gx + 12, gy - 32, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 110, 110, 0.3)';
  ctx.beginPath();
  ctx.arc(gx - 18, gy - 23, 5, 0, Math.PI * 2);
  ctx.arc(gx + 18, gy - 23, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx, gy - 22, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#6E3228';
  ctx.stroke();

  // Floating romantic heart between Bride & Groom
  drawHeart(ctx, 255, 146, 18, '#D93B54');
  drawHeart(ctx, 255, 144, 12, '#FF6B81');
}

export interface WhatsAppStickerAssets {
  pngDataUrl: string;
  webpDataUrl: string;
}

/**
 * Generates a 512x512 die-cut WhatsApp Sticker (both WebP & PNG) compositing
 * the glossy 3D Arab Bride & Groom artwork with the couple's real names stamped
 * on a metallic-gold burgundy ribbon (no fake play controls, WhatsApp compliant).
 */
export async function generateWhatsAppStickerAssets(opts: {
  phrase: string;
  coupleTitle: string;
  inviteUrl: string;
  accent?: string;
  gold?: string;
}): Promise<WhatsAppStickerAssets> {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const accent = opts.accent || '#5A0E19';
  const gold = opts.gold || '#C89F5C';

  let used3dArtwork = false;
  try {
    const sticker3d = await loadImage('/sound-sticker/wedding-sticker-clean.png');
    // Draw the 3D cartoon bride & groom sticker slightly elevated to leave room for the couple nameplate
    ctx.drawImage(sticker3d, 22, 0, 468, 468);
    used3dArtwork = true;
  } catch {
    // Fallback to vector medallion if 3D asset fails to load
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.beginPath();
    ctx.arc(256, 252, 232, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(256, 252, 218, 0, Math.PI * 2);
    const bgGrad = ctx.createRadialGradient(256, 210, 30, 256, 252, 220);
    bgGrad.addColorStop(0, '#FFFDF9');
    bgGrad.addColorStop(0.75, '#FFF3E0');
    bgGrad.addColorStop(1, '#F6DFC0');
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = accent;
    ctx.stroke();
    ctx.restore();

    drawSparkle(ctx, 118, 178, 12, gold);
    drawSparkle(ctx, 396, 176, 11, gold);
    drawBrideAndGroom(ctx, accent, gold);
  }

  // Personalized Couple Nameplate Banner fused at the bottom with thick white die-cut outline
  const cleanNames = opts.coupleTitle.replace(/\s*&\s*/g, ' ♥ ').trim();
  const pillY = used3dArtwork ? 430 : 356;
  const pillH = 62;
  const pillW = 396;
  const pillX = (512 - pillW) / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  drawRoundedRect(ctx, pillX - 5, pillY - 5, pillW + 10, pillH + 10, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  const grad = ctx.createLinearGradient(0, pillY, 0, pillY + pillH);
  grad.addColorStop(0, '#721322');
  grad.addColorStop(1, accent);
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 31);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#E7C274';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFE9B2';
  const fontSize = cleanNames.length > 22 ? 26 : 32;
  ctx.font = `bold ${fontSize}px "Aref Ruqaa", Amiri, Cairo, serif`;
  ctx.fillText(cleanNames, 256, pillY + 42);
  ctx.restore();

  const pngDataUrl = canvas.toDataURL('image/png');
  const webpCandidate = canvas.toDataURL('image/webp', 0.86);
  const webpDataUrl = webpCandidate.startsWith('data:image/webp') ? webpCandidate : pngDataUrl;

  return { pngDataUrl, webpDataUrl };
}

/**
 * Backwards-compatible wrapper returning the 512x512 PNG WhatsApp Sticker data URL.
 */
export async function generateWhatsAppStickerPng(opts: {
  phrase: string;
  coupleTitle: string;
  inviteUrl: string;
  accent?: string;
  gold?: string;
}): Promise<string> {
  const { pngDataUrl } = await generateWhatsAppStickerAssets(opts);
  return pngDataUrl;
}

/**
 * Generates a crisp 1024x1024 luxury standalone QR Code card PNG (framed in royal gold & burgundy)
 * plus a pure scannable QR PNG for printing on physical cards, tables, or sharing on WhatsApp.
 */
export async function generateInvitationQrCardPng(opts: {
  targetUrl: string;
  coupleTitle: string;
  subtitle?: string;
  accent?: string;
  gold?: string;
}): Promise<{ framedQrDataUrl: string; pureQrDataUrl: string }> {
  const accent = opts.accent || '#5A0E19';
  const gold = opts.gold || '#C89F5C';

  const pureQrDataUrl = await QRCode.toDataURL(opts.targetUrl, {
    width: 800,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: { dark: accent, light: '#FFFFFF' },
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Luxury warm ivory-cream parchment backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, '#FFFDF8');
  bgGrad.addColorStop(1, '#F6E5CB');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Double metallic gold border
  ctx.save();
  drawRoundedRect(ctx, 28, 28, 968, 968, 44);
  ctx.lineWidth = 8;
  ctx.strokeStyle = gold;
  ctx.stroke();

  drawRoundedRect(ctx, 48, 48, 928, 928, 34);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = `${accent}55`;
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';

  // Top label
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px Cairo, sans-serif';
  ctx.fillText('♥ دعوة خاصة ♥', 512, 118);

  // Couple Names
  const cleanTitle = opts.coupleTitle.replace(/\s*&\s*/g, ' ♥ ').trim();
  ctx.fillStyle = accent;
  ctx.font = 'bold 58px "Aref Ruqaa", "Cormorant Garamond", Amiri, serif';
  ctx.fillText(cleanTitle, 512, 198);

  // QR Container
  const qrImg = await loadImage(pureQrDataUrl);
  ctx.save();
  ctx.shadowColor = 'rgba(90, 14, 25, 0.16)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  drawRoundedRect(ctx, 232, 238, 560, 560, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = gold;
  ctx.stroke();
  ctx.restore();

  ctx.drawImage(qrImg, 262, 268, 500, 500);

  // Center heart monogram badge inside high-error-correction QR
  ctx.save();
  ctx.beginPath();
  ctx.arc(512, 518, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = gold;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(512, 518, 34, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = '#FFE4A3';
  ctx.font = 'bold 28px serif';
  ctx.fillText('♥♥', 512, 528);
  ctx.restore();

  // Bottom callout
  ctx.fillStyle = accent;
  ctx.font = 'bold 32px Cairo, sans-serif';
  ctx.fillText(opts.subtitle || 'امسح الكود لفتح الدعوة وسماع الفرحة 💌', 512, 876);

  ctx.fillStyle = '#7A5458';
  ctx.font = '22px monospace';
  ctx.fillText(opts.targetUrl.replace(/^https?:\/\//, ''), 512, 926);

  return {
    framedQrDataUrl: canvas.toDataURL('image/png'),
    pureQrDataUrl,
  };
}

export interface StoryVideoResult {
  blobUrl: string;
  extension: 'mp4' | 'webm';
}

/**
 * Generates an animated 9:16 vertical WhatsApp Status / Reels video (720x1280, ~4.5s)
 * featuring the Royal Lanterns hero or couple photo, animated 3D couple sticker,
 * couple names, venue, date, falling rose petals, floating hearts, and real audio!
 */
export async function generateWeddingStoryVideo(opts: {
  coupleTitle: string;
  eventLabel: string;
  dateText?: string;
  venueText?: string;
  photoUrl?: string;
  audioUrl?: string;
  namesEn?: boolean;
}): Promise<StoryVideoResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('المتصفح لا يدعم تسجيل الفيديو مباشرة.');
  }

  const W = 720;
  const H = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const [stickerImg, heroImg] = await Promise.all([
    loadImage('/sound-sticker/wedding-sticker-clean.png').catch(() => null),
    loadImage(opts.photoUrl || '/royal-card/hero-lanterns-couple.webp').catch(() => null),
  ]);

  // Mix real audio (custom uploaded MP3/WAV or our master Egyptian Zaghroota MP3) into MediaStream
  const videoStream = canvas.captureStream(24);
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let durationSec = 4.4;

  const combinedStream = new MediaStream([...videoStream.getVideoTracks()]);

  if (AudioCtx) {
    try {
      audioCtx = new AudioCtx();
      const audioSrcUrl = opts.audioUrl || '/sound-sticker/congratulations.mp3?v=2';
      const resp = await fetch(audioSrcUrl);
      if (resp.ok) {
        const arrBuf = await resp.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(arrBuf);
        durationSec = Math.min(15.5, Math.max(4.5, decoded.duration));
        const dest = audioCtx.createMediaStreamDestination();
        audioSource = audioCtx.createBufferSource();
        audioSource.buffer = decoded;
        audioSource.connect(dest);
        dest.stream.getAudioTracks().forEach((tr) => combinedStream.addTrack(tr));
      }
    } catch {
      // Proceed cleanly with video-only stream if cross-origin audio blocks decode
    }
  }

  const mimeCandidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const isMp4 = chosenMime.includes('mp4');

  const recorder = new MediaRecorder(
    combinedStream,
    chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: 2_400_000 } : undefined,
  );
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const petals = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 97 + 40) % W,
    y0: -((i * 113) % 420),
    vy: 140 + (i % 5) * 32,
    sway: 24 + (i % 4) * 10,
    size: 10 + (i % 4) * 3,
  }));

  const cleanTitle = opts.coupleTitle.replace(/\s*&\s*/g, ' ♥ ').trim();

  const drawStoryFrame = (t: number) => {
    // Rich Royal Burgundy & Warm Gold gradient background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#5A0E19');
    bg.addColorStop(0.5, '#3C0811');
    bg.addColorStop(1, '#240409');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Ornate Cream Parchment inner card
    ctx.save();
    drawRoundedRect(ctx, 36, 48, W - 72, H - 96, 44);
    const cardGrad = ctx.createLinearGradient(0, 48, 0, H - 48);
    cardGrad.addColorStop(0, '#FFFBF2');
    cardGrad.addColorStop(1, '#F5DEC0');
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#D4AF62';
    ctx.stroke();
    ctx.restore();

    // Top Hero Artwork (Lanterns or Couple Photo) inside clipped top rounded banner
    if (heroImg) {
      ctx.save();
      drawRoundedRect(ctx, 52, 64, W - 104, 340, 32);
      ctx.clip();
      const sc = Math.max((W - 104) / heroImg.width, 340 / heroImg.height);
      const dw = heroImg.width * sc;
      const dh = heroImg.height * sc;
      ctx.drawImage(heroImg, (W - dw) / 2, 64 + (340 - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Center Animated 3D Sticker with celebratory bounce + joyful sway
    if (stickerImg) {
      const bounce =
        t < 0.6 ? 0.85 + 0.15 * (1 - Math.exp(-6 * (t / 0.6)) * Math.cos(8 * (t / 0.6))) : 1;
      const pulse = 1 + 0.025 * Math.sin(t * 4.5);
      const angle = 0.03 * Math.sin(t * 3.2);
      const sSize = 400 * bounce * pulse;
      ctx.save();
      ctx.translate(W / 2, 615);
      ctx.rotate(angle);
      ctx.drawImage(stickerImg, -sSize / 2, -sSize / 2, sSize, sSize);
      ctx.restore();
    }

    // Couple Names in Royal Burgundy Banner
    ctx.save();
    drawRoundedRect(ctx, 84, 835, W - 168, 96, 48);
    ctx.fillStyle = '#5A0E19';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#E5C175';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFE9B2';
    ctx.font = opts.namesEn
      ? 'italic bold 52px "Cormorant Garamond", Georgia, serif'
      : 'bold 52px "Aref Ruqaa", Amiri, Cairo, serif';
    ctx.fillText(cleanTitle, W / 2, 900);
    ctx.restore();

    // Event Label, Date & Venue
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5A0E19';
    ctx.font = 'bold 30px Cairo, sans-serif';
    ctx.fillText(opts.eventLabel || 'دعوة زفاف خاصة', W / 2, 990);

    if (opts.dateText) {
      ctx.fillStyle = '#4A1820';
      ctx.font = 'bold 26px Cairo, sans-serif';
      ctx.fillText(opts.dateText, W / 2, 1044);
    }
    if (opts.venueText) {
      ctx.fillStyle = '#7A1E28';
      ctx.font = 'bold 28px Cairo, sans-serif';
      ctx.fillText(`📍 ${opts.venueText}`, W / 2, 1094);
    }

    // Animated Sound Wave Bars at bottom
    const nBars = 15;
    for (let i = 0; i < nBars; i++) {
      const env = 1 - Math.abs((i - 7) / 7);
      const bh = 12 + 34 * env * (0.35 + 0.65 * Math.abs(Math.sin(t * 10 + i * 0.7)));
      const bx = W / 2 - 140 + i * 20;
      ctx.fillStyle = i % 2 === 0 ? '#5A0E19' : '#C89F5C';
      drawRoundedRect(ctx, bx, 1152 - bh / 2, 8, bh, 4);
      ctx.fill();
    }

    ctx.fillStyle = '#5A0E19';
    ctx.font = 'bold 22px Cairo, sans-serif';
    ctx.fillText('وجودكم .. سر سعادتنا ♥ • فرحتنا', W / 2, 1208);

    // Falling Crimson Rose Petals
    for (const p of petals) {
      const py = (p.y0 + p.vy * t) % (H + 80);
      const px = p.x + Math.sin(t * 2.5 + p.x) * p.sway;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 1.4 + p.x);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(196, 34, 58, 0.75)';
      ctx.fill();
      ctx.restore();
    }
  };

  return new Promise<StoryVideoResult>((resolve, reject) => {
    recorder.onstop = () => {
      if (audioCtx) void audioCtx.close();
      const blob = new Blob(chunks, { type: chosenMime || 'video/webm' });
      resolve({
        blobUrl: URL.createObjectURL(blob),
        extension: isMp4 ? 'mp4' : 'webm',
      });
    };
    recorder.onerror = () => {
      if (audioCtx) void audioCtx.close();
      reject(new Error('تعذر توليد فيديو الستوري.'));
    };

    recorder.start();
    if (audioSource) {
      try {
        audioSource.start(0);
      } catch {
        // Ignore if already started
      }
    }

    const startTs = performance.now();
    const step = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      drawStoryFrame(elapsed);
      if (elapsed < durationSec) {
        requestAnimationFrame(step);
      } else {
        if (audioSource) {
          try {
            audioSource.stop();
          } catch {
            // Ignore stop errors
          }
        }
        recorder.stop();
      }
    };
    requestAnimationFrame(step);
  });
}
