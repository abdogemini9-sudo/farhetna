interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  light?: boolean;
}

const ICON_SIZES = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
} as const;

export function BrandLogo({ size = 'md', showTagline = true, light = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-3">
      <img
        src="/icon-192.png"
        alt="شعار فرحتنا"
        className={`${ICON_SIZES[size]} rounded-xl border border-gold-500/40 object-cover shadow-xs`}
      />
      <span className="flex flex-col text-start">
        <span
          className={`font-serif font-bold leading-none ${
            size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl'
          } ${light ? 'text-ivory-50' : 'text-brand-900'}`}
        >
          فرحتنا
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[11px] font-semibold ${
              light ? 'text-ivory-100/75' : 'text-stone-500'
            }`}
          >
            دعوات رقمية مصرية فاخرة
          </span>
        )}
      </span>
    </span>
  );
}
