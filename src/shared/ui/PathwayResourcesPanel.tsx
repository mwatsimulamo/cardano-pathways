import { useTranslation } from "react-i18next";
import type { ResolvedResource } from "../../../content/schemas/content";
import { StepResourceCard } from "./StepResourceCard";

interface PathwayResourcesPanelProps {
  resources: ResolvedResource[];
}

export function PathwayResourcesPanel({ resources }: PathwayResourcesPanelProps) {
  const { t } = useTranslation();

  if (resources.length === 0) {
    return null;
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
      <p className="type-support mt-2 max-w-2xl text-[var(--color-text-muted)]">
        {t("pathway.stepResourcesHint")}
      </p>
      <ul className="mt-6 divide-y divide-[var(--color-border)] p-0 list-none">
        {resources.map((resource) => (
          <li key={resource.id}>
            <StepResourceCard resource={resource} variant="row" />
          </li>
        ))}
      </ul>
    </section>
  );
}
