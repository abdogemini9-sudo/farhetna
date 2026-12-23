import { createFileRoute } from '@tanstack/react-router';
import { Card, StatusBadge } from '@/components/ui';
import { FARHETNA_MODULES } from '@/modules';

export const Route = createFileRoute('/modules')({
  component: ModulesPage,
});

function ModulesPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <StatusBadge tone="brand">Modular Domain Architecture</StatusBadge>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">
          الوحدات النطاقية المعتمدة ({FARHETNA_MODULES.length} وحدة)
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-stone-600">
          تم تأسيس حدود معمارية واضحة لكل وحدة داخل{' '}
          <code className="rounded bg-ivory-200 px-1.5 py-0.5 text-xs">src/modules/</code> دون كتابة
          تطبيقات وهمية في Phase 0، بحيث تُنفّذ كل وحدة تدريجياً في مرحلتها المخصصة.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FARHETNA_MODULES.map((mod) => (
          <Card
            key={mod.key}
            title={mod.nameAr}
            subtitle={mod.nameEn}
            action={<StatusBadge tone="neutral">{mod.phase}</StatusBadge>}
          >
            <p className="text-sm leading-relaxed text-stone-700">{mod.responsibilityAr}</p>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-brand-800/10 pt-3">
              {mod.roles.map((role) => (
                <span
                  key={role}
                  className="rounded-md bg-ivory-100 px-2 py-0.5 text-[11px] font-bold text-brand-800"
                >
                  {role}
                </span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
