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
 * Generates a 512x512 die-cut WhatsApp Sticker (both WebP & PNG) featuring
 * a cute illustrated Bride & Groom, thick white WhatsApp sticker outline,
 * Egyptian festive phrase ribbon, couple names, and a compact scannable QR badge.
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

  const accent = opts.accent || '#511419';
  const gold = opts.gold || '#C89F5C';

  // 1. Thick glossy white WhatsApp die-cut sticker base with subtle drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(256, 252, 232, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // 2. Inner luxury cream & velvet medallion backdrop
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

  // Inner gold dashed decorative ring
  ctx.beginPath();
  ctx.arc(256, 252, 206, 0, Math.PI * 2);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = gold;
  ctx.stroke();
  ctx.restore();

  // 3. Decorative sparkles & mini hearts
  drawSparkle(ctx, 118, 178, 12, gold);
  drawSparkle(ctx, 396, 176, 11, gold);
  drawSparkle(ctx, 134, 290, 8, accent);
  drawSparkle(ctx, 382, 292, 8, accent);
  drawHeart(ctx, 148, 140, 10, '#D93B54');
  drawHeart(ctx, 366, 140, 10, '#D93B54');

  // 4. Illustrated Bride & Groom in the center!
  drawBrideAndGroom(ctx, accent, gold);

  // 5. Top festive Egyptian ribbon pill (e.g. "زغروطة للفرح 🎊" / "ألف مبروك ♥")
  ctx.save();
  drawRoundedRect(ctx, 96, 36, 320, 56, 28);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = gold;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFDF9';
  ctx.font = 'bold 30px Cairo, sans-serif';
  ctx.fillText(opts.phrase || 'ألف مبروك ♥', 256, 74);
  ctx.restore();

  // 6. Bottom luxury nameplate banner with couple names
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  drawRoundedRect(ctx, 44, 344, 424, 72, 36);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, 50, 350, 412, 60, 30);
  ctx.lineWidth = 2;
  ctx.strokeStyle = gold;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFDF9';
  ctx.font = 'bold 34px "Aref Ruqaa", Amiri, Cairo, serif';
  ctx.fillText(opts.coupleTitle, 256, 391);
  ctx.restore();

  // 7. Bottom sound & link callout pill + compact QR badge
  ctx.save();
  drawRoundedRect(ctx, 118, 426, 276, 44, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = gold;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 20px Cairo, sans-serif';
  ctx.fillText('🔊 افتح الدعوة واسمع الفرحة', 256, 455);
  ctx.restore();

  // Compact scannable QR medallion at bottom-right edge
  const qrData = await QRCode.toDataURL(opts.inviteUrl, {
    width: 96,
    margin: 1,
    color: { dark: accent, light: '#FFFFFF' },
  });
  const qrImg = await loadImage(qrData);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 6;
  drawRoundedRect(ctx, 396, 398, 92, 92, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = gold;
  ctx.stroke();
  ctx.drawImage(qrImg, 404, 406, 76, 76);
  ctx.restore();

  const pngDataUrl = canvas.toDataURL('image/png');
  const webpCandidate = canvas.toDataURL('image/webp', 0.92);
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
