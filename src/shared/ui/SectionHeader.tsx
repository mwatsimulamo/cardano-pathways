interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  titleId?: string;
  headingLevel?: "h1" | "h2";
  /** Wider measure for homepage-style sections */
  wide?: boolean;
  /** Larger section title */
  size?: "default" | "large";
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  titleId,
  headingLevel = "h2",
  wide = false,
  size = "default",
}: SectionHeaderProps) {
  const alignClass =
    align === "center" ? "mx-auto text-center" : wide ? "max-w-4xl" : "max-w-3xl";
  const Heading = headingLevel;
  const titleClass =
    size === "large"
      ? "home-section-title text-[var(--color-text-primary)]"
      : "type-section-title text-[var(--color-text-primary)]";

  return (
    <header className={alignClass}>
      {eyebrow ? (
        <p className="section-eyebrow text-[var(--color-brand-text)]">{eyebrow}</p>
      ) : null}
      <Heading id={titleId} className={`${titleClass} ${eyebrow ? "mt-2" : ""}`}>
        {title}
      </Heading>
      {description ? (
        <p
          className={`text-[var(--color-text-secondary)] ${
            wide ? "type-lead mt-4 max-w-3xl" : "type-support mt-3 max-w-2xl"
          }`}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}
