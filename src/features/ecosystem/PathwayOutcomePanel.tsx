import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";
import {
  loadUserContext,
  mergeUserContext,
} from "@/domain/navigation/user-context-session";
import type {
  PathwayRecommendation,
  SupportedLocale,
  UserContext,
} from "../../../content/schemas/content";
import { StepResourceCard } from "@/shared/ui/StepResourceCard";
import { DirectionOutcomePanel } from "@/features/ecosystem/ChooseDirectionExperience";

interface PathwayOutcomePanelProps {
  pathwayId: string;
  locale: SupportedLocale;
}

function pathwayHref(slug: string, entryStepId?: string): string {
  return entryStepId ? `/pathways/${slug}/${entryStepId}` : `/pathways/${slug}`;
}

export function PathwayOutcomePanel({ pathwayId, locale }: PathwayOutcomePanelProps) {
  const { t } = useTranslation();
  const outcome = contentRepository.getPathwayOutcome(pathwayId);
  const copy = contentRepository.getPathwayOutcomeCopy(locale)?.pathways[pathwayId];
  const directionLabels = contentRepository.getDirectionLabels(locale);
  const [selectedRecommendation, setSelectedRecommendation] =
    useState<PathwayRecommendation | null>(null);

  const suggestedPathways = useMemo(() => {
    if (!outcome) return [];
    const published = new Set(contentRepository.getPublishedPathwayIds());
    return outcome.suggestedPathwayIds
      .filter((id) => published.has(id))
      .map((id) => contentRepository.getPathwayById(id, locale))
      .filter((pathway): pathway is NonNullable<typeof pathway> => pathway != null);
  }, [outcome, locale]);

  const fallbackResources = useMemo(() => {
    if (!outcome?.ecosystemFallbackDirectionId) return [];
    const ids = contentRepository.resolveDirectionResourceIds(
      outcome.ecosystemFallbackDirectionId,
    );
    return contentRepository.getResourcesByIds(ids, locale);
  }, [outcome, locale]);

  const baseUserContext = useMemo(
    () => mergeUserContext({ completedFoundation: true }),
    [],
  );

  const handleDirectionSelect = (directionId: string) => {
    const stored = loadUserContext();
    const userContext: UserContext = {
      ...stored,
      ...baseUserContext,
      directionId,
    };
    const recommendation = pathwayMatcher.recommend({
      locale,
      matchedIntent: null,
      userContext,
    });
    setSelectedRecommendation(recommendation);
  };

  if (!outcome) return null;

  return (
    <section
      aria-labelledby="pathway-outcome-heading"
      className="mt-10 border-t border-[var(--color-border)] pt-8"
    >
      <h2
        id="pathway-outcome-heading"
        className="type-item-title text-[var(--color-text-primary)]"
      >
        {copy?.whereNext ?? t("pathway.outcomeWhereNext")}
      </h2>
      <p className="type-support mt-2 max-w-2xl text-[var(--color-text-secondary)]">
        {copy?.chooseHint ?? t("pathway.outcomeChooseHint")}
      </p>

      {suggestedPathways.length > 0 && (
        <div className="mt-6">
          <h3 className="type-body font-bold text-[var(--color-text-primary)]">
            {t("pathway.outcomeSuggestedPathways")}
          </h3>
          <ul className="mt-3 grid gap-3 p-0 list-none sm:grid-cols-2">
            {suggestedPathways.map((pathway) => (
              <li key={pathway.id}>
                <Link
                  to={pathwayHref(
                    pathway.slug,
                    contentRepository.resolveEntryStepId(pathway.id, baseUserContext),
                  )}
                  className="surface-card block rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4 transition-colors hover:border-[var(--color-brand)]"
                >
                  <span className="type-body font-bold text-[var(--color-text-primary)]">
                    {pathway.title}
                  </span>
                  <span className="type-support mt-1 block text-[var(--color-text-secondary)]">
                    {pathway.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {outcome.suggestedDirectionIds.length > 0 && (
        <div className="mt-8">
          <h3 className="type-body font-bold text-[var(--color-text-primary)]">
            {t("pathway.outcomeSuggestedDirections")}
          </h3>
          <ul className="mt-3 grid gap-3 p-0 list-none sm:grid-cols-2">
            {outcome.suggestedDirectionIds.map((directionId) => {
              const label = directionLabels[directionId];
              return (
                <li key={directionId}>
                  <button
                    type="button"
                    onClick={() => handleDirectionSelect(directionId)}
                    aria-label={label?.title ?? directionId}
                    className="surface-card w-full rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4 text-left transition-colors hover:border-[var(--color-brand)]"
                  >
                    <span className="type-body font-bold text-[var(--color-text-primary)]">
                      {label?.title ?? directionId}
                    </span>
                    <span className="type-support mt-1 block text-[var(--color-text-secondary)]">
                      {label?.shortDescription}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {selectedRecommendation && (
        <DirectionOutcomePanel
          recommendation={selectedRecommendation}
          locale={locale}
        />
      )}

      {fallbackResources.length > 0 && (
        <div className="mt-8">
          <h3 className="type-body font-bold text-[var(--color-text-primary)]">
            {t("pathway.outcomeEcosystemResources")}
          </h3>
          <ul className="mt-4 grid gap-4 p-0 list-none sm:grid-cols-2">
            {fallbackResources.map((resource) => (
              <li key={resource.id} className="min-h-full">
                <StepResourceCard resource={resource} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
