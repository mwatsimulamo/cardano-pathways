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

  const gridClass =
    resources.length === 1
      ? "grid gap-4"
      : "grid gap-4 sm:grid-cols-2";

  return (
    <section
      aria-labelledby="resources-heading"
      className="mt-10 border-t border-[var(--color-border)] pt-8"
    >
      <h2 id="resources-heading" className="type-item-title text-[var(--color-text-primary)]">
        {t("pathway.stepResources")}
      </h2>
      <p className="type-support mt-1 max-w-2xl text-[var(--color-text-muted)]">
        {t("pathway.stepResourcesHint")}
      </p>
      <ul className={`${gridClass} mt-6 p-0 list-none`}>
        {resources.map((resource) => (
          <li key={resource.id} className="min-h-full">
            <StepResourceCard resource={resource} />
          </li>
        ))}
      </ul>
    </section>
  );
}
