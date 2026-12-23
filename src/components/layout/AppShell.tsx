import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui';
import { getPublicEnv } from '@/config/env';
import { useAuth } from '@/modules/auth';

interface AppShellProps {
  children: ReactNode;
}

const BASE_NAV_ITEMS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/dashboard', label: 'لوحة التحكم' },
  { to: '/ai-studio', label: 'AI Studio' },
  { to: '/billing', label: 'الباقات' },
  { to: '/modules', label: 'الوحدات' },
  { to: '/status', label: 'الحالة' },
] as const;

export function AppShell({ children }: AppShellProps) {
  const { env } = getPublicEnv();
  const { user, profile, logout } = useAuth();
  const role = profile?.role;

  return (
    <div className="flex min-h-screen flex-col bg-ivory-50 text-stone-900" dir="rtl">
      <header className="sticky top-0 z-30 border-b border-brand-800/10 bg-ivory-50/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-3 text-brand-900 no-underline">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-800 font-serif text-lg font-bold text-ivory-100 shadow-xs">
              ف
            </span>
            <div>
              <span className="block text-base font-extrabold leading-tight">
                {env.VITE_APP_NAME}
              </span>
              <span className="block text-[11px] font-semibold text-stone-500">
                FARHETNA • منصة الدعوات الرقمية
              </span>
            </div>
          </Link>

          <nav aria-label="التنقل الرئيسي" className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {BASE_NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
                inactiveProps={{
                  className: 'text-stone-700 hover:bg-brand-50 hover:text-brand-800',
                }}
                className="rounded-full px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
              >
                {item.label}
              </Link>
            ))}

            {(role === 'operator' || role === 'admin') && (
              <Link
                to="/operator"
                activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
                inactiveProps={{
                  className: 'text-stone-700 hover:bg-brand-50 hover:text-brand-800',
                }}
                className="rounded-full px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
              >
                التشغيل
              </Link>
            )}

            {(role === 'reseller' || role === 'admin') && (
              <Link
                to="/reseller"
                activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
                inactiveProps={{
                  className: 'text-stone-700 hover:bg-brand-50 hover:text-brand-800',
                }}
                className="rounded-full px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
              >
                الشركاء
              </Link>
            )}

            {role === 'admin' && (
              <Link
                to="/admin"
                activeProps={{ className: 'bg-brand-800 text-ivory-50' }}
                inactiveProps={{
                  className: 'text-stone-700 hover:bg-brand-50 hover:text-brand-800',
                }}
                className="rounded-full px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm"
              >
                الإدارة
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-2 border-s border-brand-800/15 ps-2">
                <span className="hidden text-xs font-bold text-brand-900 sm:inline">
                  {profile?.full_name || user.email}
                </span>
                <Button variant="secondary" size="sm" onClick={() => void logout()}>
                  خروج
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="secondary" size="sm">
                  دخول
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="border-t border-brand-800/10 bg-ivory-100/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-stone-600 sm:px-6">
          <p className="font-semibold text-brand-900">
            منصة فرحتنا (FARHETNA) — منصة الدعوات الرقمية المصرية
          </p>
          <p>React + TypeScript + TanStack Start SSR + Tailwind CSS + Supabase</p>
        </div>
      </footer>
    </div>
  );
}
