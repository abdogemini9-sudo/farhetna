import type { ReactNode } from 'react';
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
import appCss from '@/styles/app.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'فرحتنا | FARHETNA — منصة الدعوات الرقمية المصرية' },
      {
        name: 'description',
        content: 'منصة فرحتنا (FARHETNA) — منصة SaaS مصرية لإنشاء وإدارة الدعوات الرقمية.',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700;800&display=swap',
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
  const isFullBleed = pathname.startsWith('/i/') || pathname.startsWith('/demo/');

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
