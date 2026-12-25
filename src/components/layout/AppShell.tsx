import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { InstallAppButton } from '@/components/pwa/InstallAppButton';
import { BrandLogo, Button } from '@/components/ui';
import { useAuth } from '@/modules/auth';

interface AppShellProps {
  children: ReactNode;
}

const ORDER_WHATSAPP_URL =
  'https://wa.me/?text=' +
  encodeURIComponent('أهلاً منصة فرحتنا! عاوز أطلب تصميم وتنفيذ دعوة رقمية لمناسبتي 🎉');

export function AppShell({ children }: AppShellProps) {
  const { user, profile, logout } = useAuth();
  const isStaff =
    profile?.role === 'admin' || profile?.role === 'operator' || profile?.role === 'reseller';

  return (
    <div className="flex min-h-screen flex-col bg-ivory-50 text-stone-900" dir="rtl">
      <header className="sticky top-0 z-30 border-b border-brand-800/10 bg-ivory-50/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="no-underline">
            <BrandLogo size="md" />
          </Link>

          <nav aria-label="التنقل الرئيسي" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Link
              to="/"
              activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
              inactiveProps={{
                className: 'text-stone-700 hover:bg-brand-50 hover:text-brand-800',
              }}
              className="rounded-full px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
            >
              الرئيسية
            </Link>

            <a
              href="/#templates"
              className="rounded-full px-3 py-1.5 text-xs font-bold text-stone-700 no-underline transition-colors hover:bg-brand-50 hover:text-brand-800 sm:text-sm"
            >
              نماذج الدعوات
            </a>

            <a
              href="/#features"
              className="rounded-full px-3 py-1.5 text-xs font-bold text-stone-700 no-underline transition-colors hover:bg-brand-50 hover:text-brand-800 sm:text-sm"
            >
              مميزاتنا
            </a>

            <Link
              to="/try"
              activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
              inactiveProps={{
                className: 'bg-brand-50 text-brand-800 hover:bg-brand-100',
              }}
              className="rounded-full px-3.5 py-1.5 text-xs font-bold no-underline transition-colors sm:text-sm"
            >
              جرّب كارتك لايف ✨
            </Link>

            <InstallAppButton variant="header" />

            {user && isStaff ? (
              <div className="flex items-center gap-1.5 border-s border-brand-800/15 ps-2">
                <Link to="/studio">
                  <Button size="sm">استوديو التنفيذ</Button>
                </Link>
                {profile?.role === 'admin' && (
                  <Link to="/admin">
                    <Button variant="secondary" size="sm">
                      الإدارة
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" size="sm" onClick={() => void logout()}>
                  خروج
                </Button>
              </div>
            ) : (
              <a
                href={ORDER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white no-underline shadow-xs transition-colors hover:bg-emerald-800"
              >
                اطلب دعوتك واتساب 💬
              </a>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="border-t border-brand-800/10 bg-ivory-100/80 pb-20 sm:pb-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-stone-600 sm:px-6">
          <p className="font-bold text-brand-900">
            © {new Date().getFullYear()} منصة فرحتنا — لتصميم وتنفيذ الدعوات الرقمية الفاخرة
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/try" className="font-bold text-brand-800 no-underline hover:underline">
              جرّب كارتك بالاسم والألوان ✨
            </Link>
            <InstallAppButton variant="footer" />
            <Link
              to="/demo/$tpl"
              params={{ tpl: 'royal-lanterns-velvet' }}
              className="no-underline hover:text-brand-800"
            >
              معاينة النماذج
            </Link>
            <a
              href={ORDER_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-800 no-underline hover:underline"
            >
              تواصل واتساب للطلب 💬
            </a>
          </div>
        </div>
      </footer>

      <InstallAppButton variant="banner" />
    </div>
  );
}
