import { useTranslation } from "react-i18next";
import type { ResolvedResource } from "../../../content/schemas/content";
import { StepResourceCard } from "./StepResourceCard";

interface PathwayResourcesPanelProps {
  resources: ResolvedResource[];
  variant?: "default" | "inline";
  headingId?: string;
}

export function PathwayResourcesPanel({
  resources,
  variant = "default",
  headingId = "resources-heading-inline",
}: PathwayResourcesPanelProps) {
  const { t } = useTranslation();

  if (resources.length === 0) {
    return null;
  }

  if (variant === "inline") {
    return (
      <section aria-labelledby={headingId} className="pathway-resources-inline mt-10">
        <h3
          id={headingId}
          className="pathway-resources-inline__label type-label text-[var(--color-text-muted)]"
        >
          {t("pathway.reading.goDeeper")}
        </h3>
        <ul className="pathway-resource-tiles mt-4 p-0 list-none">
          {resources.map((resource) => (
            <li key={resource.id} className="pathway-resource-tiles__item">
              <StepResourceCard resource={resource} variant="pathway-tile" />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="resources-heading"
      className="mt-12 border-t border-[var(--color-border)] pt-10"
    >
      <h2
        id="resources-heading"
        className="type-section-title text-[var(--color-text-primary)]"
      >
        {t("pathway.stepResources")}
      </h2>
      <ul className="pathway-resource-tiles mt-6 p-0 list-none">
        {resources.map((resource) => (
          <li key={resource.id} className="pathway-resource-tiles__item">
            <StepResourceCard resource={resource} variant="pathway-tile" />
          </li>
        ))}
      </ul>
    </section>
  );
}
