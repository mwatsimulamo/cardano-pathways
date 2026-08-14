import type { ReactNode } from "react";

type SectionVariant = "canvas" | "paper" | "brand";

interface SectionProps {
  id?: string;
  children: ReactNode;
  variant?: SectionVariant;
  className?: string;
  /** For scroll-margin when linked via hash */
  scrollMargin?: boolean;
  tabIndex?: number;
  "aria-labelledby"?: string;
}

const variantClass: Record<SectionVariant, string> = {
  canvas: "surface-canvas",
  paper: "surface-paper",
  brand: "section-brand",
};

export function Section({
  id,
  children,
  variant = "canvas",
  className = "",
  scrollMargin = false,
  tabIndex,
  "aria-labelledby": ariaLabelledby,
}: SectionProps) {
  return (
    <section
      id={id}
      tabIndex={tabIndex}
      aria-labelledby={ariaLabelledby}
      className={`${variantClass[variant]} ${scrollMargin ? "scroll-mt-[5.5rem]" : ""} ${className}`.trim()}
    >
      {children}
    </section>
  );
}
