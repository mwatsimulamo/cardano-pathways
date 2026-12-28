import { useState } from "react";

const BRAND_LOGO_SRC = "/brand/cardano-logo.svg";

interface BrandLogoSlotProps {
  size?: number;
  className?: string;
}

/**
 * Drop your official Cardano logo at public/brand/cardano-logo.svg
 * (SVG or PNG named cardano-logo.svg / update BRAND_LOGO_SRC if needed).
 */
export function BrandLogoSlot({ size = 36, className = "" }: BrandLogoSlotProps) {
  const [useFallback, setUseFallback] = useState(false);

  if (useFallback) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-brand-soft)] ${className}`}
        style={{ width: size, height: size }}
        title="Add public/brand/cardano-logo.svg"
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={BRAND_LOGO_SRC}
      alt=""
      width={size}
      height={size}
      className={`brand-logo shrink-0 object-contain ${className}`}
      onError={() => setUseFallback(true)}
    />
  );
}

export { BRAND_LOGO_SRC };
