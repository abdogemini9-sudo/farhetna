import type { TemplateTheme } from './service';

export type TemplateLayoutStyle =
  'royal-lanterns' | 'arched-velvet' | 'solid-cards' | 'arched-minimal' | 'ornate-frame';

export interface FarhetnaTemplatePreset {
  key: string;
  nameAr: string;
  nameEn: string;
  badgeAr: string;
  tags: string[];
  descriptionAr: string;
  sampleGroomAr: string;
  sampleBrideAr: string;
  sampleGroomEn: string;
  sampleBrideEn: string;
  sampleEventAr: string;
  sampleEventEn: string;
  theme: TemplateTheme & {
    gold?: string;
    layoutStyle: TemplateLayoutStyle;
  };
}

export const FARHETNA_TEMPLATES: readonly FarhetnaTemplatePreset[] = [
  {
    key: 'royal-lanterns-velvet',
    nameAr: 'الفوانيس الملكية والعنابي',
    nameEn: 'Royal Egyptian Lanterns',
    badgeAr: 'حصري • الإصدار الملكي ✨',
    tags: ['Royal', 'Lanterns', 'Velvet', 'Roses', '3D Couple', 'Audio'],
    descriptionAr:
      'تصميم مصري ملكي بفوانيس ذهبية مضيئة، ستائر عنابية وورود، ظرف بختم شمعي بقلبين، بتلات ورد متساقطة، عداد ملكي ومشغل زغروطة/موسيقى مدمج.',
    sampleGroomAr: 'أحمد',
    sampleBrideAr: 'منى',
    sampleGroomEn: 'Ahmed',
    sampleBrideEn: 'Mona',
    sampleEventAr: 'حفل زفاف',
    sampleEventEn: 'Royal Wedding',
    theme: {
      bg: '#F7E6CE',
      surface: '#FFF8EC',
      fg: '#3F0E13',
      accent: '#5A0E19',
      gold: '#C89F5C',
      headingFont: "'Aref Ruqaa', 'Amiri', serif",
      layoutStyle: 'royal-lanterns',
    },
  },
  {
    key: 'minimalism-v3-dark-red',
    nameAr: 'المخمل العنابي V3',
    nameEn: 'Minimalism V3 - Dark Red',
    badgeAr: 'الأكثر فخامة',
    tags: ['Minimalist', 'Dark Red', 'Velvet', 'Roses', 'Luxurious'],
    descriptionAr:
      'كارت فاخر على مخمل عنابي داكن: كل قسم على لوحة بارشمنت كريمية مقوّسة، ظرف نبيتي بختم شمع ذهبي بقلبين، وستارة مخملية وباقة ورد عنابي وعاجي.',
    sampleGroomAr: 'أحمد',
    sampleBrideAr: 'حسناء',
    sampleGroomEn: 'Ahmed',
    sampleBrideEn: 'Hasnaa',
    sampleEventAr: 'حفل زفاف',
    sampleEventEn: 'Wedding Ceremony',
    theme: {
      bg: '#460D13',
      surface: '#FFF7EB',
      fg: '#3d1518',
      accent: '#511419',
      gold: '#C89F5C',
      headingFont: "'Aref Ruqaa', 'Amiri', serif",
      layoutStyle: 'arched-velvet',
    },
  },
  {
    key: 'dark-red',
    nameAr: 'العنابي الكلاسيكي',
    nameEn: 'Minimalism - Dark Red',
    badgeAr: 'الأكثر طلباً',
    tags: ['Minimalist', 'Burgundy', 'Classic'],
    descriptionAr: 'ورق كريمي دافئ مع بطاقات عنابية داكنة وختم شمع ذهبي وتصميم تحريري أنيق.',
    sampleGroomAr: 'أحمد',
    sampleBrideAr: 'حسناء',
    sampleGroomEn: 'Ahmed',
    sampleBrideEn: 'Hasnaa',
    sampleEventAr: 'حفل زفاف',
    sampleEventEn: 'Wedding Ceremony',
    theme: {
      bg: '#FFF7EB',
      surface: '#FFFDF9',
      fg: '#3d1518',
      accent: '#511419',
      gold: '#C89F5C',
      headingFont: "'Aref Ruqaa', 'Amiri', serif",
      layoutStyle: 'solid-cards',
    },
  },
  {
    key: 'minimalism-dark-blue',
    nameAr: 'الكحلي الملكي',
    nameEn: 'Minimalism - Dark Blue',
    badgeAr: 'كلاسيك راقٍ',
    tags: ['Minimalist', 'Navy Blue', 'Editorial'],
    descriptionAr: 'ورق عاجي هادئ مع ظرف كحلي ملكي وختم شمع ذهبي وتفاصيل زهور زرقاء أنيقة.',
    sampleGroomAr: 'طارق',
    sampleBrideAr: 'ندى',
    sampleGroomEn: 'Tarek',
    sampleBrideEn: 'Nada',
    sampleEventAr: 'حفل زفاف',
    sampleEventEn: 'Wedding Ceremony',
    theme: {
      bg: '#F7F9FC',
      surface: '#FFFFFF',
      fg: '#17253B',
      accent: '#13294B',
      gold: '#C89F5C',
      headingFont: "'Amiri', serif",
      layoutStyle: 'solid-cards',
    },
  },
  {
    key: 'jasmine-white',
    nameAr: 'الياسمين الأبيض',
    nameEn: 'Jasmine - White',
    badgeAr: 'ناعم وزهري',
    tags: ['Minimalist', 'Floral', 'Olive'],
    descriptionAr: 'ألواح بيضاء مقوّسة ناعمة مع أوراق زيتون هادئة وزهور ياسمين كريمية.',
    sampleGroomAr: 'عمر',
    sampleBrideAr: 'نور',
    sampleGroomEn: 'Omar',
    sampleBrideEn: 'Nour',
    sampleEventAr: 'كتب كتاب وزفاف',
    sampleEventEn: 'Katb Ketab & Wedding',
    theme: {
      bg: '#FAF9F5',
      surface: '#FFFFFF',
      fg: '#2F3A2B',
      accent: '#4D5E46',
      gold: '#B69B66',
      headingFont: "'Amiri', serif",
      layoutStyle: 'arched-minimal',
    },
  },
  {
    key: 'pearl-white',
    nameAr: 'اللؤلؤ الشامبين',
    nameEn: 'Pearl - White',
    badgeAr: 'جديد • لؤلؤي',
    tags: ['Pearl', 'White', 'Champagne Gold'],
    descriptionAr: 'ورق عاجي ناعم مع أقواس بيضاء وحدود ذهب شامبين ولمسات لؤلؤية راقية.',
    sampleGroomAr: 'كريم',
    sampleBrideAr: 'سلمى',
    sampleGroomEn: 'Karim',
    sampleBrideEn: 'Salma',
    sampleEventAr: 'حفل زفاف',
    sampleEventEn: 'Wedding Ceremony',
    theme: {
      bg: '#FAF6F0',
      surface: '#FFFFFF',
      fg: '#3C3124',
      accent: '#9B7A3E',
      gold: '#D4B77C',
      headingFont: "'Aref Ruqaa', 'Amiri', serif",
      layoutStyle: 'arched-minimal',
    },
  },
  {
    key: 'baroque-gold',
    nameAr: 'الباروك الذهبي',
    nameEn: 'Baroque - Gold',
    badgeAr: 'فخامة فندقية',
    tags: ['Baroque', 'Gold', 'Luxury'],
    descriptionAr: 'إطار باروك ذهبي مزدوج فاخر على ورق بارشمنت دافئ لحفلات القاعات الكبرى.',
    sampleGroomAr: 'يوسف',
    sampleBrideAr: 'مريم',
    sampleGroomEn: 'Youssef',
    sampleBrideEn: 'Mariam',
    sampleEventAr: 'حفل زفاف',
    sampleEventEn: 'Royal Wedding',
    theme: {
      bg: '#FDF8EE',
      surface: '#FFFDF9',
      fg: '#3B2D16',
      accent: '#8A6826',
      gold: '#C89F5C',
      headingFont: "'Amiri', serif",
      layoutStyle: 'ornate-frame',
    },
  },
  {
    key: 'emerald-gold',
    nameAr: 'الزمردي والذهبي',
    nameEn: 'Emerald & Gold',
    badgeAr: 'مثالي لكتب الكتاب',
    tags: ['Emerald', 'Gold', 'Katb Ketab'],
    descriptionAr:
      'أناقة الأخضر الزمردي العميق مع لمسات الذهب والورق العاجي لحفلات الزفاف وكتب الكتاب.',
    sampleGroomAr: 'يوسف',
    sampleBrideAr: 'مريم',
    sampleGroomEn: 'Youssef',
    sampleBrideEn: 'Mariam',
    sampleEventAr: 'كتب كتاب وزفاف',
    sampleEventEn: 'Katb Ketab & Wedding',
    theme: {
      bg: '#FAF6EE',
      surface: '#FFFDF8',
      fg: '#132A22',
      accent: '#123C2E',
      gold: '#C89F5C',
      headingFont: "'Amiri', serif",
      layoutStyle: 'solid-cards',
    },
  },
  {
    key: 'blush-rose',
    nameAr: 'الوردي الرومانسي',
    nameEn: 'Blush Rose',
    badgeAr: 'خطوبة وقراءة فاتحة',
    tags: ['Engagement', 'Rose', 'Romantic'],
    descriptionAr: 'درجات الورد الدافئ والكريمي الناعم، مثالي لحفلات الخطوبة وقراءة الفاتحة.',
    sampleGroomAr: 'مصطفى',
    sampleBrideAr: 'فرح',
    sampleGroomEn: 'Mostafa',
    sampleBrideEn: 'Farah',
    sampleEventAr: 'حفل خطوبة',
    sampleEventEn: 'Engagement Party',
    theme: {
      bg: '#FFF7F8',
      surface: '#FFFFFF',
      fg: '#4A1F28',
      accent: '#8C3B4A',
      gold: '#D4A59A',
      headingFont: "'Aref Ruqaa', 'Amiri', serif",
      layoutStyle: 'solid-cards',
    },
  },
] as const;

export function getTemplatePreset(key?: string): FarhetnaTemplatePreset {
  return FARHETNA_TEMPLATES.find((t) => t.key === key) ?? FARHETNA_TEMPLATES[0]!;
}
