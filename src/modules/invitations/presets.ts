import type { TemplateTheme } from '@/modules/invitations';

export interface FarhetnaTemplatePreset {
  key: string;
  nameAr: string;
  badgeAr: string;
  descriptionAr: string;
  sampleGroom: string;
  sampleBride: string;
  sampleEventAr: string;
  theme: TemplateTheme;
}

export const FARHETNA_TEMPLATES: readonly FarhetnaTemplatePreset[] = [
  {
    key: 'dark-red',
    nameAr: 'العنابي الملكي',
    badgeAr: 'الأكثر طلباً',
    descriptionAr: 'تصميم فاخر باللون العنابي الداكن والورق الكريمي الدافئ مع ختم الشمع والزهور.',
    sampleGroom: 'أحمد',
    sampleBride: 'حسناء',
    sampleEventAr: 'حفل زفاف',
    theme: {
      bg: '#FFF7EB',
      surface: '#FFFDF9',
      fg: '#3d1518',
      accent: '#511419',
      headingFont: 'Amiri, serif',
    },
  },
  {
    key: 'emerald-gold',
    nameAr: 'الزمردي والذهبي',
    badgeAr: 'مثالي لكتب الكتاب',
    descriptionAr:
      'أناقة الأخضر الزمردي العميق مع لمسات الذهب والورق العاجي لحفلات الزفاف وكتب الكتاب.',
    sampleGroom: 'يوسف',
    sampleBride: 'مريم',
    sampleEventAr: 'كتب كتاب وزفاف',
    theme: {
      bg: '#FAF6EE',
      surface: '#FFFDF8',
      fg: '#132A22',
      accent: '#123C2E',
      headingFont: 'Amiri, serif',
    },
  },
  {
    key: 'royal-ivory',
    nameAr: 'العاجي والذهبي الملكي',
    badgeAr: 'كلاسيك فندقي',
    descriptionAr: 'طابع فندقي راقٍ بدرجات البرونز الذهبي والعاجي المشرق لحفلات القاعات الكبرى.',
    sampleGroom: 'عمر',
    sampleBride: 'نور',
    sampleEventAr: 'حفل زفاف',
    theme: {
      bg: '#FFFDF7',
      surface: '#FFFFFF',
      fg: '#3A2D18',
      accent: '#7A5B26',
      headingFont: 'Amiri, serif',
    },
  },
  {
    key: 'minimal-brown',
    nameAr: 'الموكا والبيج الهادئ',
    badgeAr: 'مودرن وبسيط',
    descriptionAr: 'بساطة عصرية بدرجات القهوة الدافئة والبيج الطبيعي لعشاق الهدوء والرقي.',
    sampleGroom: 'كريم',
    sampleBride: 'سلمى',
    sampleEventAr: 'حفل زفاف',
    theme: {
      bg: '#FBF6F0',
      surface: '#FFFDFB',
      fg: '#38251C',
      accent: '#5C3D2E',
      headingFont: 'Amiri, serif',
    },
  },
  {
    key: 'blush-rose',
    nameAr: 'الوردي الرومانسي',
    badgeAr: 'خطوبة وقراءة فاتحة',
    descriptionAr: 'درجات الورد الدافئ والكريمي الناعم، مثالي لحفلات الخطوبة وقراءة الفاتحة.',
    sampleGroom: 'مصطفى',
    sampleBride: 'فرح',
    sampleEventAr: 'حفل خطوبة',
    theme: {
      bg: '#FFF7F8',
      surface: '#FFFFFF',
      fg: '#4A1F28',
      accent: '#8C3B4A',
      headingFont: 'Amiri, serif',
    },
  },
] as const;

export function getTemplatePreset(key?: string): FarhetnaTemplatePreset {
  return FARHETNA_TEMPLATES.find((t) => t.key === key) ?? FARHETNA_TEMPLATES[0]!;
}
