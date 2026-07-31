import { useState } from "react";

/** Static hero art from public/brand/hero-illustration.png */
export const HERO_ILLUSTRATION_SRC = "/brand/hero-illustration.png";

interface HeroIllustrationSlotProps {
  className?: string;
}

/**
 * Place your hero illustration at public/brand/hero-illustration.png
 * (or update HERO_ILLUSTRATION_SRC for .webp / .svg).
 */
export function HeroIllustrationSlot({ className = "" }: HeroIllustrationSlotProps) {
  const [useFallback, setUseFallback] = useState(false);

  if (useFallback) {
    return (
      <div
        className={`hero-illustration-slot hero-illustration-slot--empty aspect-[4/3] w-full rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-brand-soft)] ${className}`}
        data-hero-illustration="placeholder"
        title="public/brand/hero-illustration.png"
        aria-hidden="true"
      />
    );
  }

  return (
    <figure
      className={`hero-illustration-slot hero-illustration-slot--frame m-0 w-full ${className}`}
      data-hero-illustration="loaded"
    >
      <img
        src={HERO_ILLUSTRATION_SRC}
        alt=""
        width={960}
        height={720}
        decoding="async"
        className="hero-illustration-slot__image h-auto w-full object-contain"
        onError={() => setUseFallback(true)}
      />
    </figure>
  );
}
