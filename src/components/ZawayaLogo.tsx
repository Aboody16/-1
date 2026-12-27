interface ZawayaLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

/**
 * Official Zawaya solid vector mark ("كنبة في زاوية" isometric corner sofa + honey diamond dot)
 * Designed strictly on a 30° isometric grid matching the brand identity guide.
 */
export function ZawayaLogo({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
}: ZawayaLogoProps) {
  const isLight = variant === 'light';
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-11 w-11' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-2xl';
  const wordmarkColor = isLight ? 'text-[#FBF5EE]' : 'text-[#6A2433]';

  // Exact brand colors
  const topHighlight = isLight ? '#FBF5EE' : '#D9A79A';
  const leftFace = isLight ? '#D9A79A' : '#6A2433';
  const rightFace = isLight ? '#E7C5BC' : '#331218';
  const seatInner = isLight ? '#FBF5EE' : '#FBF5EE';
  const honeyDot = '#E3A23F';

  return (
    <span className="inline-flex items-center gap-2 shrink-0 select-none">
      <svg
        viewBox="0 0 64 56"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
        fill="none"
      >
        {/* Outer isometric corner sofa backrest */}
        <polygon points="32,4 58,19 58,31 32,16" fill={leftFace} />
        <polygon points="32,4 6,19 6,31 32,16" fill={rightFace} />
        {/* Top backrest bevel */}
        <polygon points="32,4 58,19 51,23 32,12 13,23 6,19" fill={topHighlight} />
        {/* Inner L-shaped sofa seat cushion */}
        <polygon points="32,18 49,28 49,35 32,25 15,35 15,28" fill={seatInner} />
        {/* Seat front base depth */}
        <polygon points="32,25 49,35 42,39 32,33 22,39 15,35" fill={isLight ? '#D9A79A' : '#6A2433'} />
        {/* Signature honey diamond dot (النقطة) */}
        <polygon points="32,38 40,44 32,50 24,44" fill={honeyDot} />
      </svg>

      {showWordmark && (
        <span className={`font-display font-extrabold leading-none tracking-tight ${textSize} ${wordmarkColor}`}>
          زوايا
        </span>
      )}
    </span>
  );
}
