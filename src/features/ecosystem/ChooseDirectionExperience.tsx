import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";
import type {
  PathwayRecommendation,
  SupportedLocale,
  UserContext,
} from "../../../content/schemas/content";
import { StepResourceCard } from "@/shared/ui/StepResourceCard";

interface ChooseDirectionExperienceProps {
  locale: SupportedLocale;
  completedFoundation?: boolean;
  userContext?: UserContext;
  onRecommendation: (recommendation: PathwayRecommendation) => void;
}

function pathwayHref(slug: string, entryStepId?: string): string {
  return entryStepId ? `/pathways/${slug}/${entryStepId}` : `/pathways/${slug}`;
}

export function ChooseDirectionExperience({
  locale,
  completedFoundation = false,
  userContext: extraContext,
  onRecommendation,
}: ChooseDirectionExperienceProps) {
  const { t } = useTranslation();
  const directions = contentRepository.getDirections();
  const labels = contentRepository.getDirectionLabels(locale);
  const foundationCopy = contentRepository.getEcosystemOutcomeCopy(locale)?.foundation;

  const [selectedDirectionId, setSelectedDirectionId] = useState<string | null>(null);

  const handleSelect = (directionId: string) => {
    setSelectedDirectionId(directionId);
    const recommendation = pathwayMatcher.recommend({
      locale,
      matchedIntent: null,
      userContext: {
        ...extraContext,
        directionId,
        completedFoundation: completedFoundation ?? true,
      },
    });
    onRecommendation(recommendation);
  };

  const heading = useMemo(
    () => ({
      known: foundationCopy?.foundationsKnown ?? t("direction.foundationsKnown"),
      where: foundationCopy?.whereNext ?? t("direction.whereNext"),
      hint: foundationCopy?.chooseHint ?? t("direction.chooseHint"),
    }),
    [foundationCopy, t],
  );

  return (
    <section
      aria-labelledby="choose-direction-heading"
      className="mt-10 border-t border-[var(--color-border)] pt-8"
    >
      <p className="type-meta uppercase tracking-[0.08em] text-[var(--color-brand-text)]">
        {heading.known}
      </p>
      <h2
        id="choose-direction-heading"
        className="type-item-title mt-2 text-[var(--color-text-primary)]"
      >
        {heading.where}
      </h2>
      <p className="type-support mt-2 max-w-2xl text-[var(--color-text-secondary)]">
        {heading.hint}
      </p>
      <ul className="mt-6 grid gap-3 p-0 list-none sm:grid-cols-2">
        {directions.map((direction) => {
          const label = labels[direction.id];
          const isSelected = selectedDirectionId === direction.id;
          return (
            <li key={direction.id}>
              <button
                type="button"
                onClick={() => handleSelect(direction.id)}
                aria-pressed={isSelected}
                aria-label={label?.title ?? direction.id}
                className={`surface-card w-full rounded-[var(--radius-lg)] border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-[var(--color-brand-text)] ring-1 ring-[var(--color-brand-text)]"
                    : "border-[var(--color-border)] hover:border-[var(--color-brand-text)]"
                }`}
              >
                <span className="type-body font-bold text-[var(--color-text-primary)]">
                  {label?.title ?? direction.id}
                </span>
                <span className="type-support mt-1 block text-[var(--color-text-secondary)]">
                  {label?.shortDescription}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface DirectionOutcomePanelProps {
  recommendation: PathwayRecommendation;
  locale: SupportedLocale;
}

export function DirectionOutcomePanel({
  recommendation,
  locale,
}: DirectionOutcomePanelProps) {
  const { t } = useTranslation();
  const copy = contentRepository.getEcosystemOutcomeCopy(locale);
  const reasonText =
    copy?.reasons[recommendation.reasonKey] ??
    copy?.reasons.direction_pending ??
    t("direction.pendingDefault");

  if (recommendation.status === "available" && recommendation.pathwayId) {
    const pathway = contentRepository.getPathwayById(recommendation.pathwayId, locale);
    if (!pathway) return null;
    return (
      <div
        className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6"
        role="status"
      >
        <p className="type-body text-[var(--color-text-secondary)]">{reasonText}</p>
        <p className="type-body mt-2 font-bold text-[var(--color-text-primary)]">
          {pathway.title}
        </p>
        <Link
          to={pathwayHref(
            pathway.slug,
            recommendation.entryStepId ??
              contentRepository.resolveEntryStepId(recommendation.pathwayId, {
                completedFoundation: true,
              }),
          )}
          className="btn-primary mt-4 inline-flex"
        >
          {t("discovery.startPathway")}
        </Link>
      </div>
    );
  }

  if (
    recommendation.status === "direction_route" &&
    recommendation.ecosystemResourceIds.length > 0
  ) {
    const resources = contentRepository.getResourcesByIds(
      recommendation.ecosystemResourceIds,
      locale,
    );
    return (
      <div className="mt-8 space-y-4" role="status" aria-live="polite">
        <h3 className="type-body font-bold text-[var(--color-text-primary)]">
          {t("direction.panelRouteTitle")}
        </h3>
        <p className="type-body text-[var(--color-text-secondary)]">{reasonText}</p>
        <ul className="grid gap-4 p-0 list-none sm:grid-cols-2">
          {resources.map((resource) => (
            <li key={resource.id} className="min-h-full">
              <StepResourceCard resource={resource} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-6"
      role="status"
    >
      <h3 className="type-body font-bold text-[var(--color-text-primary)]">
        {t("direction.panelPendingTitle")}
      </h3>
      <p className="type-body mt-2 text-[var(--color-text-secondary)]">{reasonText}</p>
    </div>
  );
}
