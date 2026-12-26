'use client';

export const OSJA_LOGO_SRC = '/brand/osja-symbol.svg';

interface BrandLogoProps {
  size?: number;
  glow?: boolean;
  priority?: boolean;
  framed?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Renders OSJA's custom geometric split-chevron vector emblem inspired by Ojas.
 * Framed inside a sleek obsidian squircle badge by default for consistent alignment
 * across navigation, hero centerpiece, and About surfaces.
 */
export function BrandLogo({
  size = 32,
  glow = false,
  framed = true,
  tone = 'light',
  className = '',
}: BrandLogoProps) {
  const fill = tone === 'light' ? '#F5F5F7' : '#0B0B0F';
  const symbolSize = framed ? Math.round(size * 0.68) : size;

  const symbol = (
    <svg
      width={symbolSize}
      height={symbolSize}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <g fill={fill}>
        <path d="M 49.16 12.43 C 51.85 10.46 55.21 10.46 58.23 12.11 L 69.99 19.03 C 73.18 20.92 73.35 23.67 69.66 26.26 L 23.54 57.55 C 19.59 60.22 18.08 63.52 18.42 69.02 C 18.5 70.59 17.07 71.06 15.39 69.49 C 10.69 65.09 8 60.06 8 55.11 L 8 46.23 C 8 42.61 9.51 39.94 13.21 37.27 Z" />
        <path d="M 50.84 87.57 C 48.15 89.54 44.79 89.54 41.77 87.89 L 30.01 80.97 C 26.82 79.08 26.65 76.33 30.34 73.74 L 76.46 42.45 C 80.41 39.78 81.92 36.48 81.58 30.98 C 81.5 29.41 82.93 28.94 84.61 30.51 C 89.31 34.91 92 39.94 92 44.89 L 92 53.77 C 92 57.39 90.49 60.06 86.79 62.73 Z" />
      </g>
    </svg>
  );

  if (!framed) {
    return (
      <span
        role="img"
        aria-label="OSJA geometric emblem"
        className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
        style={{ width: size, height: size }}
      >
        {symbol}
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label="OSJA geometric emblem"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-[24%] border border-[#262530] bg-gradient-to-b from-[#14141A] to-[#0A0A0E] ${
        glow
          ? 'shadow-[0_18px_48px_-14px_rgba(0,0,0,0.9),0_0_28px_-12px_rgba(245,245,247,0.18),inset_0_1px_0_rgba(255,255,255,0.08)]'
          : 'shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
      } ${className}`}
      style={{ width: size, height: size }}
    >
      {symbol}
    </span>
  );
}
