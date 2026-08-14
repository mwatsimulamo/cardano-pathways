import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type {
  ResolvedPathway,
  ResolvedStep,
  SupportedLocale,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import { StepResourceCard } from "@/shared/ui/StepResourceCard";

interface PathwaySharedResourcesSectionProps {
  pathway: ResolvedPathway;
  steps: ResolvedStep[];
  locale: SupportedLocale;
}

export function PathwaySharedResourcesSection({
  pathway,
  steps,
  locale,
}: PathwaySharedResourcesSectionProps) {
  const { t } = useTranslation();

  const resources = useMemo(() => {
    const resourceIds = new Set<string>();

    for (const step of steps) {
      for (const resourceId of step.resourceIds) {
        resourceIds.add(resourceId);
      }
    }

    const outcome = contentRepository.getPathwayOutcome(pathway.id);
    if (outcome?.ecosystemFallbackDirectionId) {
      for (const resourceId of contentRepository.resolveDirectionResourceIds(
        outcome.ecosystemFallbackDirectionId,
      )) {
        resourceIds.add(resourceId);
      }
    }

    return contentRepository.getResourcesByIds([...resourceIds], locale);
  }, [pathway.id, steps, locale]);

  if (!resources.length) return null;

  return (
    <section
      className="pathway-shared-resources"
      aria-labelledby="pathway-shared-resources-title"
    >
      <div className="pathway-shared-resources__card">
        <header className="pathway-shared-resources__header">
          <h2
            id="pathway-shared-resources-title"
            className="pathway-shared-resources__title type-section-title text-[var(--color-text-primary)]"
          >
            {t("pathway.reading.sharedResourcesTitle")}
          </h2>
          <p className="pathway-shared-resources__intro type-support">
            {t("pathway.reading.sharedResourcesIntro")}
          </p>
        </header>
        <ul className="pathway-resource-tiles pathway-shared-resources__list p-0 list-none">
          {resources.map((resource) => (
            <li key={resource.id} className="pathway-resource-tiles__item">
              <StepResourceCard resource={resource} variant="pathway-tile" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
