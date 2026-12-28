interface HighMaxLogoProps {
  variant?: 'dark' | 'light' | 'blush' | 'berry';
  size?: 'sm' | 'md' | 'lg';
  badge?: boolean;
  showWordmark?: boolean;
}

const PALETTE = {
  /** Dark ink lockup for Warm Ivory (#FAF6F2) light surfaces */
  dark: {
    hm: '#2A1F1D',
    v: '#2A1F1D',
    spark: '#C89D5C',
    ar: 'text-[#2A1F1D]',
    en: 'text-[#6E2C3E]',
    badgeBg: '#E8B4BC',
    badgeRing: '#2A1F1D',
    badgeHm: '#2A1F1D',
    badgeV: '#FAF6F2',
    badgeSpark: '#C89D5C',
  },
  /** Light ink lockup for Espresso Noir (#2A1F1D) dark surfaces */
  light: {
    hm: '#C89D5C',
    v: '#FAF6F2',
    spark: '#E8B4BC',
    ar: 'text-[#FAF6F2]',
    en: 'text-[#C89D5C]',
    badgeBg: '#2A1F1D',
    badgeRing: '#C89D5C',
    badgeHm: '#C89D5C',
    badgeV: '#FAF6F2',
    badgeSpark: '#E8B4BC',
  },
  /** Rose Blush (#E8B4BC) surface lockup */
  blush: {
    hm: '#2A1F1D',
    v: '#FAF6F2',
    spark: '#C89D5C',
    ar: 'text-[#2A1F1D]',
    en: 'text-[#6E2C3E]',
    badgeBg: '#E8B4BC',
    badgeRing: '#2A1F1D',
    badgeHm: '#2A1F1D',
    badgeV: '#FAF6F2',
    badgeSpark: '#C89D5C',
  },
  /** Berry Velvet (#6E2C3E) surface lockup */
  berry: {
    hm: '#C89D5C',
    v: '#FAF6F2',
    spark: '#E8B4BC',
    ar: 'text-[#FAF6F2]',
    en: 'text-[#E8B4BC]',
    badgeBg: '#6E2C3E',
    badgeRing: '#C89D5C',
    badgeHm: '#C89D5C',
    badgeV: '#FAF6F2',
    badgeSpark: '#E8B4BC',
  },
} as const;

/**
 * Official HIGH MAX (هاي ماكس) crowned arch, 4-point sparkle,
 * and symmetrical serif HM monogram lockup.
 */
export function HighMaxLogo({
  variant = 'dark',
  size = 'md',
  badge = false,
  showWordmark = true,
}: HighMaxLogoProps) {
  const t = PALETTE[variant];
  const boxSize =
    size === 'sm'
      ? badge
        ? 'size-9'
        : 'h-9 w-9'
      : size === 'lg'
        ? badge
          ? 'size-14'
          : 'h-14 w-14'
        : badge
          ? 'size-11'
          : 'h-11 w-11';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-xl';
  const subSize = size === 'sm' ? 'text-[8px]' : size === 'lg' ? 'text-[10px]' : 'text-[9px]';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      {badge ? (
        <span
          className={`${boxSize} rounded-full shrink-0 flex items-center justify-center shadow-sm border border-[#C89D5C]/60`}
          style={{ backgroundColor: t.badgeBg }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 120 120" className="w-[88%] h-[88%]">
            <circle cx="60" cy="60" r="52" fill="none" stroke={t.badgeRing} strokeWidth="1.6" />
            <path
              d="M 46 44 A 14 14 0 0 1 74 44"
              fill="none"
              stroke={t.badgeHm}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M 60 28 Q 61.2 33.5 65.5 35 Q 61.2 36.5 60 42 Q 58.8 36.5 54.5 35 Q 58.8 33.5 60 28 Z"
              fill={t.badgeSpark}
            />
            <g fill="none" stroke={t.badgeHm} strokeWidth="4.2" strokeLinecap="square">
              <line x1="34" y1="50" x2="34" y2="86" />
              <line x1="46" y1="50" x2="46" y2="86" />
              <line x1="74" y1="50" x2="74" y2="86" />
              <line x1="86" y1="50" x2="86" y2="86" />
              <line x1="46" y1="68" x2="74" y2="68" strokeWidth="3.2" />
              <polyline points="34,50 60,76 86,50" stroke={t.badgeV} strokeWidth="3.8" />
            </g>
          </svg>
        </span>
      ) : (
        <svg
          viewBox="104 16 152 140"
          className={`${boxSize} shrink-0`}
          aria-hidden="true"
          fill="none"
        >
          <path
            d="M 148 48 A 32 32 0 0 1 212 48"
            fill="none"
            stroke={t.hm}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M 180 24 Q 182 32 190 34 Q 182 36 180 44 Q 178 36 170 34 Q 178 32 180 24 Z"
            fill={t.spark}
          />
          <g fill="none" stroke={t.hm} strokeWidth="9" strokeLinecap="square">
            <line x1="122" y1="64" x2="122" y2="146" />
            <line x1="148" y1="64" x2="148" y2="146" />
            <line x1="212" y1="64" x2="212" y2="146" />
            <line x1="238" y1="64" x2="238" y2="146" />
            <line x1="148" y1="106" x2="212" y2="106" strokeWidth="7" />
            <polyline points="122,64 180,128 238,64" stroke={t.v} strokeWidth="8.5" />
          </g>
          <g stroke={t.hm} strokeWidth="4" strokeLinecap="round">
            <line x1="114" y1="146" x2="130" y2="146" />
            <line x1="140" y1="146" x2="156" y2="146" />
            <line x1="204" y1="146" x2="220" y2="146" />
            <line x1="230" y1="146" x2="246" y2="146" />
          </g>
        </svg>
      )}

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-bold tracking-tight ${
              size === 'lg' ? 'leading-[1.4] pb-1' : 'leading-[1.35]'
            } ${textSize} ${t.ar}`}
          >
            هاي ماكس
          </span>
          <span
            className={`font-latin font-bold tracking-[0.34em] uppercase ${
              size === 'lg' ? 'mt-2' : 'mt-1'
            } ${subSize} ${t.en}`}
            dir="ltr"
          >
            HIGH MAX
          </span>
        </span>
      )}
    </span>
  );
}
