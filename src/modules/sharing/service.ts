import QRCode from 'qrcode';

export function buildGuestInviteUrl(origin: string, slug: string, inviteCode?: string): string {
  const base = `${origin.replace(/\/$/, '')}/i/${slug}`;
  return inviteCode ? `${base}?g=${encodeURIComponent(inviteCode)}` : base;
}

export function buildWhatsAppShareUrl(params: {
  phone?: string | null;
  guestName?: string;
  greeting?: string | null;
  inviteUrl: string;
}): string {
  const prefix = params.guestName
    ? `${params.greeting ? `${params.greeting} ` : ''}${params.guestName}،\n`
    : '';
  const text = `${prefix}يسعدنا ويشرفنا دعوتكم لحضور مناسبتنا السعيدة 🤍\nتفضلوا بفتح الدعوة وتأكيد الحضور من هنا:\n${params.inviteUrl}`;

  const digits = (params.phone ?? '').replace(/[^\d]/g, '');
  const normalizedPhone = digits.startsWith('01') && digits.length === 11 ? `2${digits}` : digits;

  return normalizedPhone
    ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 320,
    margin: 2,
    color: {
      dark: '#511419',
      light: '#FFFDF9',
    },
  });
}
