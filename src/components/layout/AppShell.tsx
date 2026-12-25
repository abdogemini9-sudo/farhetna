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
      {/* Sleek Single-Row App Header (Compact on Mobile, Full Nav on Desktop) */}
      <header className="sticky top-0 z-30 border-b border-brand-800/10 bg-ivory-50/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3.5 sm:h-auto sm:px-6 sm:py-3.5">
          <Link to="/" className="shrink-0 no-underline">
            <span className="sm:hidden">
              <BrandLogo size="sm" showTagline={false} />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo size="md" />
            </span>
          </Link>

          {/* Mobile Single-Row Action Strip (Zero Wrapping!) */}
          <div className="flex items-center gap-1.5 md:hidden">
            <InstallAppButton variant="header-compact" />
            {user && isStaff ? (
              <Link to="/studio" className="no-underline">
                <Button size="sm" className="px-2.5 py-1 text-[11px]">
                  الاستوديو
                </Button>
              </Link>
            ) : (
              <Link
                to="/try"
                className="inline-flex shrink-0 items-center rounded-full border border-brand-800/15 bg-brand-50 px-3 py-1.5 text-[11px] font-extrabold text-brand-900 no-underline transition active:scale-95"
              >
                جرّب كارتك ✨
              </Link>
            )}
          </div>

          {/* Desktop / Tablet Full Navigation */}
          <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1.5 md:flex lg:gap-2">
            <Link
              to="/"
              activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
              inactiveProps={{
                className: 'text-stone-700 hover:bg-brand-50 hover:text-brand-800',
              }}
              className="rounded-full px-3 py-1.5 text-sm font-bold no-underline transition-colors"
            >
              الرئيسية
            </Link>

            <a
              href="/#templates"
              className="rounded-full px-3 py-1.5 text-sm font-bold text-stone-700 no-underline transition-colors hover:bg-brand-50 hover:text-brand-800"
            >
              نماذج الدعوات
            </a>

            <a
              href="/#features"
              className="rounded-full px-3 py-1.5 text-sm font-bold text-stone-700 no-underline transition-colors hover:bg-brand-50 hover:text-brand-800"
            >
              مميزاتنا
            </a>

            <Link
              to="/try"
              activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
              inactiveProps={{
                className: 'bg-brand-50 text-brand-800 hover:bg-brand-100',
              }}
              className="rounded-full px-3.5 py-1.5 text-sm font-bold no-underline transition-colors"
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-3.5 pb-24 pt-4 sm:px-6 sm:py-9 md:pb-10">
        {children}
      </main>

      <footer className="border-t border-brand-800/10 bg-ivory-100/85 pb-24 md:pb-0">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-stone-600 sm:flex-row sm:px-6 sm:text-start">
          <p className="font-bold text-brand-900">
            © {new Date().getFullYear()} منصة فرحتنا — لتصميم وتنفيذ الدعوات الرقمية الفاخرة
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/try" className="font-bold text-brand-800 no-underline hover:underline">
              جرّب كارتك ✨
            </Link>
            <InstallAppButton variant="footer" />
            <a
              href={ORDER_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-800 no-underline hover:underline"
            >
              تواصل واتساب 💬
            </a>
          </div>
        </div>
      </footer>

      {/* Native-Style Luxury Mobile Bottom Navigation Bar */}
      <nav
        aria-label="تنقل التطبيق"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-gold-500/30 bg-ivory-50/95 px-2 pt-1.5 shadow-[0_-6px_24px_rgba(63,14,19,0.08)] backdrop-blur-lg md:hidden"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto grid max-w-md grid-cols-4 items-center gap-1">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            activeProps={{ className: 'bg-brand-50 text-brand-900 font-extrabold' }}
            inactiveProps={{ className: 'text-stone-500 font-bold hover:text-brand-800' }}
            className="flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[10px] no-underline transition"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5 9.5V20h14V9.5" />
            </svg>
            <span>الرئيسية</span>
          </Link>

          <a
            href="/#templates"
            className="flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-bold text-stone-500 no-underline transition hover:text-brand-800"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            <span>النماذج</span>
          </a>

          <Link
            to="/try"
            activeProps={{ className: 'bg-brand-800 text-[#FFE5A8] font-extrabold shadow-xs' }}
            inactiveProps={{ className: 'text-brand-800 bg-brand-50/70 font-extrabold' }}
            className="flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[10px] no-underline transition"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l1.9 4.7L19 9.5l-4.2 3.2 1.3 5.1L12 15l-4.1 2.8 1.3-5.1L5 9.5l5.1-1.8L12 3z" />
            </svg>
            <span>جرّب كارتك</span>
          </Link>

          <a
            href={ORDER_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-0.5 rounded-2xl bg-emerald-700 py-1.5 text-[10px] font-extrabold text-white no-underline shadow-xs transition active:scale-95"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z" />
            </svg>
            <span>اطلب واتساب</span>
          </a>
        </div>
      </nav>
    </div>
  );
}
