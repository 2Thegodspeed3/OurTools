'use client';

import Image from 'next/image';

export const TOOLIO_LOGO_SRC =
  '/assets/aistudio/B22894B6-DEFC-4DF3-946C-844057270A49_efa3d9e5.png';

interface BrandLogoProps {
  size?: number;
  glow?: boolean;
  priority?: boolean;
  className?: string;
}

/**
 * Renders Toolio's circular metallic T emblem cropped cleanly to its glowing sphere rim.
 */
export function BrandLogo({
  size = 32,
  glow = false,
  priority = false,
  className = '',
}: BrandLogoProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#050507] ${
        glow ? 'shadow-[0_0_52px_-6px_rgba(139,92,246,0.48),0_0_24px_-10px_rgba(229,231,242,0.28)]' : ''
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={TOOLIO_LOGO_SRC}
        alt="Toolio metallic T logo"
        width={size}
        height={size}
        priority={priority}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-[49.7%_47.6%] scale-[1.28]"
      />
    </span>
  );
}
