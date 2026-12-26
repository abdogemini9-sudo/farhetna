import { type ReactNode, useEffect } from 'react';
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { AppShell } from '@/components/layout/AppShell';
import { Button, ErrorState } from '@/components/ui';
import { AuthProvider } from '@/modules/auth';
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo';
import appCss from '@/styles/app.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'theme-color', content: '#511419' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { name: 'apple-mobile-web-app-title', content: 'فرحتنا' },
      { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1' },
      { name: 'author', content: 'فرحتنا | FARHETNA' },
      { name: 'geo.region', content: 'EG' },
      { name: 'geo.placename', content: 'Egypt & Arab World' },
      {
        name: 'keywords',
        content:
          'دعوة فرح الكترونية, دعوات رقمية مصر, دعوة زفاف الكترونية, تصميم دعوة فرح واتساب, كارت فرح اونلاين, دعوة خطوبة رقمية, دعوة كتب كتاب الكترونية, استيكر زغروطة واتساب, باركود دخول قاعة, دعوات زفاف فاخرة, دعوات الكترونية السعودية الامارات, فرحتنا',
      },
      { title: 'فرحتنا | أفضل منصة دعوات زفاف وخطوبة رقمية فاخرة في مصر والوطن العربي' },
      {
        name: 'description',
        content:
          'منصة فرحتنا — نصمّم وننفّذ دعوة فرحك أو خطوبتك أو كتب كتابك الرقمية بفخامة الظرف الملكي والختم الشمعي و14 لوناً، مع استيكر واتساب 3D بالزغروطة وخريطة Google Maps وتأكيد الحضور RSVP وكود QR في مصر والسعودية والإمارات والوطن العربي.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'فرحتنا | FARHETNA' },
      { property: 'og:locale', content: 'ar_EG' },
      { property: 'og:locale:alternate', content: 'ar_SA' },
      { property: 'og:locale:alternate', content: 'ar_AE' },
      { property: 'og:url', content: `${SITE_URL}/` },
      {
        property: 'og:title',
        content: 'فرحتنا | دعوات زفاف وخطوبة رقمية فاخرة في مصر والوطن العربي',
      },
      {
        property: 'og:description',
        content:
          'نصمّم وننفّذ دعوة فرحك الرقمية بفخامة الظرف الملكي مع استيكر الزغروطة 3D، خريطة القاعة، تأكيد الحضور RSVP، وكود QR فاخر.',
      },
      { property: 'og:image', content: DEFAULT_OG_IMAGE },
      { property: 'og:image:alt', content: 'نموذج كارت دعوة فرح رقمي ملكي من منصة فرحتنا' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'فرحتنا | دعوات رقمية فاخرة في مصر والوطن العربي' },
      {
        name: 'twitter:description',
        content:
          'كارت زفاف ملكي بظرف وختم شمعي + استيكر واتساب 3D بالزغروطة + كود QR وتأكيد حضور الضيوف RSVP.',
      },
      { name: 'twitter:image', content: DEFAULT_OG_IMAGE },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'sitemap', type: 'application/xml', href: '/sitemap.xml' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;600;700;800&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500;1,600&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootLayout,
  errorComponent: RootErrorBoundary,
  notFoundComponent: RootNotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isFullBleed =
    pathname.startsWith('/i/') || pathname.startsWith('/demo/') || pathname.startsWith('/s/');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration errors in restricted contexts
      });
    }
  }, []);

  return (
    <RootDocument>
      <AuthProvider>
        {isFullBleed ? (
          <Outlet />
        ) : (
          <AppShell>
            <Outlet />
          </AppShell>
        )}
      </AuthProvider>
    </RootDocument>
  );
}

function RootErrorBoundary({ error, reset }: ErrorComponentProps) {
  return (
    <RootDocument>
      <AuthProvider>
        <AppShell>
          <ErrorState
            title="تعذر عرض هذه الصفحة"
            message={error instanceof Error ? error.message : 'حدث خطأ غير متوقع أثناء التشغيل.'}
            onRetry={reset}
          />
        </AppShell>
      </AuthProvider>
    </RootDocument>
  );
}

function RootNotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="font-serif text-5xl font-bold text-brand-800">404</p>
      <h1 className="mt-3 text-xl font-extrabold text-brand-900">الصفحة غير موجودة</h1>
      <p className="mt-2 text-sm text-stone-600">المسار الذي طلبته غير موجود أو تم نقله.</p>
      <div className="mt-6">
        <Link to="/">
          <Button>العودة إلى الرئيسية</Button>
        </Link>
      </div>
    </div>
  );
}
