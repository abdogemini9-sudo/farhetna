import type { ReactNode } from 'react';

export function LoadingState({ label = 'جارٍ التحميل...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-brand-800/10 bg-white px-6 py-12 text-center"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-brand-100 border-t-brand-800" />
      <p className="text-sm font-semibold text-stone-600">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-brand-800/20 bg-ivory-100/60 px-6 py-12 text-center">
      <h3 className="text-base font-extrabold text-brand-900">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-stone-600">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'حدث خطأ غير متوقع',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-6 text-start"
    >
      <h3 className="text-base font-extrabold text-rose-900">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-rose-800">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-full bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800"
        >
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}
