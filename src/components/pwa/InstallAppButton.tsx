import { useEffect, useState } from 'react';
import { Button } from '@/components/ui';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallAppButtonProps {
  variant?: 'header' | 'header-compact' | 'footer';
}

export function InstallAppButton({ variant = 'header' }: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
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
      className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={() => setShowGuide(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-gold-500/45 bg-ivory-50 p-6 text-center shadow-2xl"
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
        <p className="mt-1 text-xs leading-relaxed text-stone-600">
          افتح المنصة كتطبيق مستقل على الشاشة الرئيسية بدون متصفح وبسرعة فائقة:
        </p>

        {isIos ? (
          <ol className="mt-4 space-y-2 rounded-2xl border border-brand-800/12 bg-white p-4 text-start text-xs font-bold leading-relaxed text-stone-800">
            <li>1. اضغط على زر المشاركة (⬆️) أسفل متصفح Safari.</li>
            <li>2. مرّر لأسفل واختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
            <li>3. اضغط «إضافة» (Add) بالأعلى — وسيظهر تطبيق «فرحتنا» فوراً!</li>
          </ol>
        ) : (
          <ol className="mt-4 space-y-2 rounded-2xl border border-brand-800/12 bg-white p-4 text-start text-xs font-bold leading-relaxed text-stone-800">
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
        className="fixed bottom-20 inset-x-4 z-50 mx-auto max-w-sm rounded-2xl bg-emerald-700 px-4 py-3 text-center text-xs font-extrabold text-white shadow-xl md:bottom-5"
      >
        ✅ تم تثبيت تطبيق «فرحتنا» على جهازك بنجاح!
      </div>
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

  if (variant === 'header-compact') {
    return (
      <>
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-gold-500/70 bg-gradient-to-l from-[#5A0E19] to-[#741625] px-3 py-1.5 text-[11px] font-extrabold text-[#FFE5A8] shadow-xs transition active:scale-95"
        >
          <svg
            className="h-3.5 w-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 20h14" />
          </svg>
          <span>نزّل التطبيق</span>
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
