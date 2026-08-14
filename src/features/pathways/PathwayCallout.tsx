import { useTranslation } from "react-i18next";
import type { CalloutVariant } from "@/features/pathways/resolve-step-callout";

interface PathwayCalloutProps {
  labelKey: string;
  content: string;
  variant?: CalloutVariant;
}

export function PathwayCallout({
  labelKey,
  content,
  variant = "insight",
}: PathwayCalloutProps) {
  const { t } = useTranslation();

  return (
    <aside
      className={`pathway-callout pathway-callout--${variant}`}
      aria-label={t(labelKey)}
    >
      <p className="pathway-callout__label type-label">{t(labelKey)}</p>
      <p className="pathway-callout__content pathway-reading-prose type-body text-[var(--color-text-primary)]">
        {content}
      </p>
    </aside>
  );
}
