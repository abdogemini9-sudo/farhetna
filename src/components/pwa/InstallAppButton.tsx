import { useEffect, useState } from 'react';
import { Button } from '@/components/ui';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallAppButtonProps {
  variant?: 'header' | 'banner' | 'footer';
}

export function InstallAppButton({ variant = 'header' }: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [installedToast, setInstalledToast] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent;
    setIsIos(/iPad|iPhone|iPod/i.test(ua) && !('MSStream' in window));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
      setInstalledToast(true);
      setTimeout(() => setInstalledToast(false), 3500);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled && !installedToast) return null;

  async function handleInstallClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide(true);
  }

  const guideModal = showGuide && (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => setShowGuide(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-gold-500/40 bg-ivory-50 p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <img
          src="/icon-192.png"
          alt="أيقونة تطبيق فرحتنا"
          className="mx-auto h-16 w-16 rounded-2xl border-2 border-gold-500 shadow-md"
        />
        <h3 className="mt-3 font-serif text-xl font-bold text-brand-900">
          تثبيت تطبيق «فرحتنا» على موبايلك 📲
        </h3>
        <p className="mt-1 text-xs text-stone-600">
          افتح المنصة كتطبيق مستقل على الشاشة الرئيسية بدون متصفح وبسرعة فائقة:
        </p>

        {isIos ? (
          <ol className="mt-4 space-y-2 rounded-2xl border border-brand-800/12 bg-white p-4 text-start text-xs font-bold text-stone-800">
            <li>1. اضغط على زر المشاركة (⬆️) أسفل متصفح Safari.</li>
            <li>2. مرّر لأسفل واختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
            <li>3. اضغط «إضافة» (Add) بالأعلى — وسيظهر تطبيق «فرحتنا» فوراً!</li>
          </ol>
        ) : (
          <ol className="mt-4 space-y-2 rounded-2xl border border-brand-800/12 bg-white p-4 text-start text-xs font-bold text-stone-800">
            <li>1. اضغط على القائمة (⋮) أعلى متصفح Chrome أو Edge.</li>
            <li>2. اختر «تثبيت التطبيق» (Install app) أو «الإضافة إلى الشاشة الرئيسية».</li>
            <li>3. اضغط «تثبيت» — وسيظهر تطبيق «فرحتنا» بأيقونته على موبايلك فوراً!</li>
          </ol>
        )}

        <Button className="mt-4 w-full" size="sm" onClick={() => setShowGuide(false)}>
          فهمت، تمام ✓
        </Button>
      </div>
    </div>
  );

  if (installedToast) {
    return (
      <div
        role="status"
        className="fixed bottom-4 inset-x-4 z-50 mx-auto max-w-sm rounded-2xl bg-emerald-700 px-4 py-3 text-center text-xs font-extrabold text-white shadow-xl"
      >
        ✅ تم تثبيت تطبيق «فرحتنا» على جهازك بنجاح!
      </div>
    );
  }

  if (variant === 'banner') {
    if (dismissedBanner) return null;
    return (
      <>
        <div className="fixed bottom-3 inset-x-3 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-gold-500/60 bg-brand-900/95 px-3.5 py-2.5 text-ivory-50 shadow-2xl backdrop-blur-md sm:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/icon-192.png"
              alt="فرحتنا"
              className="h-10 w-10 shrink-0 rounded-xl border border-gold-500/60"
            />
            <div className="min-w-0">
              <div className="truncate text-xs font-extrabold text-[#FFE5A8]">تطبيق فرحتنا</div>
              <div className="truncate text-[11px] text-ivory-100/80">
                نزّله على شاشة موبايلك كتطبيق 📲
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="rounded-full bg-[#E6C06C] px-3.5 py-1.5 text-xs font-extrabold text-brand-950 shadow-xs"
            >
              تثبيت
            </button>
            <button
              type="button"
              aria-label="إغلاق"
              onClick={() => setDismissedBanner(true)}
              className="rounded-full px-2 py-1 text-xs text-ivory-100/70 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>
        {guideModal}
      </>
    );
  }

  if (variant === 'footer') {
    return (
      <>
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="cursor-pointer font-bold text-brand-800 hover:underline"
        >
          📲 تنزيل كتطبيق على الموبايل
        </button>
        {guideModal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleInstallClick()}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/60 bg-ivory-100 px-3 py-1.5 text-xs font-extrabold text-brand-900 shadow-xs transition hover:bg-gold-500/20"
      >
        <span aria-hidden="true">📲</span>
        <span>نزّل التطبيق</span>
      </button>
      {guideModal}
    </>
  );
}
