export const SITE_URL = 'https://farhetna.dataanalysistopfoods.workers.dev';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/royal-card/showcase-hero-card.webp`;
export const SITE_LOGO_URL = `${SITE_URL}/icon-512.png`;

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const SEO_FAQS: readonly SeoFaqItem[] = [
  {
    question: 'ما هي منصة فرحتنا للدعوات الرقمية؟',
    answer:
      'منصة فرحتنا هي منصة مصرية عربية متخصصة في تصميم وتنفيذ دعوات الزفاف والخطوبة وكتب الكتاب والتخرج الرقمية الفاخرة حسب الطلب، بتصميم الكارت الملكي والظرف والختم الشمعي واستيكر واتساب ثلاثي الأبعاد بالزغروطة، لعملائنا في مصر والسعودية والإمارات وكافة دول الوطن العربي.',
  },
  {
    question: 'هل أقدر أجرّب شكل كارت فرحي بالاسم والألوان قبل ما أطلب؟',
    answer:
      'أيوة! ادخل على صفحة «جرّب كارتك لايف» (/try)، اكتب اسم العريس والعروسة (بالعربي أو الإنجليزي) واسم القاعة والتاريخ، وجرّب 14 لوحة ألوان ملكية مخصصة للدعوات وشوف الكارت قدام عينك فوراً قبل التواصل للطلب عبر واتساب.',
  },
  {
    question: 'إزاي استيكر الزغروطة الصوتي بيتبعت على واتساب؟',
    answer:
      'بنجهّزلك استيكر عريس وعروسة ثلاثي الأبعاد (3D) باسمكم، ومعاه رابط صفحة تفاعلية أنيقة أول ما الضيف يضغط على الاستيكر بيسمع الزغروطة المصرية الأصلية أو أغنيتكم الخاصة ويقدر يفتح كارت الدعوة الكامل مباشرة بضغطة زر.',
  },
  {
    question: 'هل الدعوات متاحة لخارج مصر في السعودية والإمارات والخليج؟',
    answer:
      'بالتأكيد! كل دعوات فرحتنا رقمية وتعمل على أي موبايل في أي دولة حول العالم، ونخدم العرائس والعرسان في مصر، السعودية، الإمارات، الكويت، قطر، البحرين، عُمان، الأردن، وباقي دول الوطن العربي مع دعم التواريخ واللغتين العربية والإنجليزية.',
  },
  {
    question: 'إيه اللي بستلمه لما أطلب دعوة من منصة فرحتنا؟',
    answer:
      'بتستلم حزمة مشاركة كاملة جاهزة للإرسال: رابط الدعوة الملكي الخاص بكم (يشتغل على الموبايل بظرف وختم شمعي وعداد تنازلي وخريطة Google Maps وتأكيد حضور RSVP ودفتر تهاني)، بالإضافة إلى استيكر الزفاف الصوتي 3D، كود QR فاخر، وفيديو ستوري 9:16 بالصوت.',
  },
  {
    question: 'هل ينفع أكتب أسماء العروسين بالإنجليزي جوه دعوة عربي؟',
    answer:
      'طبعاً! تقدر تتحكم في لغة الدعوة ولغة أسماء العروسين بشكل مستقل تماماً — سواء عربي بخط رقعة فاخر أو إنجليزي بخط سيريف ملكي (مثل Mahmoud ♥ Huda) داخل نفس الكارت.',
  },
] as const;

export const ARAB_REGIONS = [
  'مصر (القاهرة · الجيزة · الإسكندرية · الساحل)',
  'السعودية (الرياض · جدة · الدمام)',
  'الإمارات (دبي · أبوظبي · الشارقة)',
  'الكويت',
  'قطر (الدوحة)',
  'الأردن (عمّان)',
  'البحرين وعُمان',
  'المغرب العربي وكل الدول العربية',
] as const;

export function buildHomeJsonLd(): string {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'فرحتنا | FARHETNA',
        alternateName: ['منصة فرحتنا', 'فرحتنا للدعوات الرقمية', 'FARHETNA Digital Invitations'],
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: SITE_LOGO_URL,
          width: 512,
          height: 512,
        },
        image: DEFAULT_OG_IMAGE,
        description:
          'منصة مصرية عربية لتصميم وتنفيذ دعوات الزفاف والخطوبة وكتب الكتاب الرقمية الفاخرة حسب الطلب مع ظرف تفاعلي، ختم شمعي، استيكر واتساب 3D بالزغروطة، خريطة Google Maps، كود QR، وتأكيد حضور الضيوف RSVP.',
        areaServed: [
          { '@type': 'Country', name: 'Egypt' },
          { '@type': 'Country', name: 'Saudi Arabia' },
          { '@type': 'Country', name: 'United Arab Emirates' },
          { '@type': 'Country', name: 'Kuwait' },
          { '@type': 'Country', name: 'Qatar' },
          { '@type': 'Country', name: 'Bahrain' },
          { '@type': 'Country', name: 'Oman' },
          { '@type': 'Country', name: 'Jordan' },
          { '@type': 'Country', name: 'Lebanon' },
          { '@type': 'Country', name: 'Morocco' },
          { '@type': 'Country', name: 'Tunisia' },
        ],
        knowsLanguage: ['ar', 'en'],
        availableLanguage: ['Arabic', 'English'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'فرحتنا — منصة الدعوات الرقمية الفاخرة',
        inLanguage: 'ar',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Service',
        '@id': `${SITE_URL}/#service`,
        name: 'تصميم وتنفيذ دعوات الزفاف والخطوبة الرقمية الفاخرة',
        serviceType: 'Digital Wedding Invitations & Event QR Experiences',
        provider: { '@id': `${SITE_URL}/#organization` },
        description:
          'خدمة تصميم وتنفيذ دعوات فرح وخطوبة وكتب كتاب وتخرج رقمية مخصصة بالكامل مع 14 لوحة ألوان ملكية، ظرف وختم شمعي، استيكر واتساب 3D بالزغروطة، خريطة Google Maps، تأكيد حضور RSVP، كود QR ملكي، وفيديو ستوري 9:16.',
        areaServed: [
          'مصر',
          'المملكة العربية السعودية',
          'الإمارات العربية المتحدة',
          'الكويت',
          'قطر',
          'الأردن',
          'الوطن العربي',
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'خدمات فرحتنا للدعوات الرقمية',
          itemListElement: [
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'كارت دعوة زفاف ملكي بظرف وختم شمعي و14 لوناً',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'استيكر زفاف واتساب 3D بالزغروطة أو الأغنية الخاصة',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'بطاقة دخول VIP بالباركود وتنظيم باب القاعة',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'ألبوم صور الضيوف بباركود الترابيزات والتهنئة الصوتية',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'بوابة العروسين الخاصة لمتابعة الحضور والتهاني لايف',
              },
            },
          ],
        },
      },
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/#webapp`,
        name: 'تطبيق فرحتنا — تجربة كارت الدعوة لايف',
        url: `${SITE_URL}/try`,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'All (PWA — Android, iOS, Web)',
        inLanguage: 'ar',
        description:
          'أداة تفاعلية لمعاينة كارت دعوة الزفاف الملكي بأسماء العروسين (عربي أو إنجليزي) وتجربة 14 لوحة ألوان فاخرة مباشرة على الموبايل.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EGP',
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: SEO_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return JSON.stringify(graph);
}

export function buildNoIndexMeta(title: string) {
  return [
    { title },
    { name: 'robots', content: 'noindex, nofollow, noarchive' },
    { name: 'googlebot', content: 'noindex, nofollow' },
  ];
}
