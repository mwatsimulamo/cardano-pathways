import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import type {
  PathwayRecommendation,
  ResolvedPathway,
  ResolvedResource,
} from "../../../content/schemas/content";
import {
  buildExplorationHref,
  hasExploration,
} from "@/integrations/git-content/explorations";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  getRecommendationMatchLabelKey,
  getRecommendationPanelTitleKey,
} from "@/domain/navigation/get-recommendation-explanation-key";
import { StepResourceCard } from "@/shared/ui/StepResourceCard";

interface RecommendationPanelProps {
  recommendation: PathwayRecommendation;
  locale: string;
  interpretationSummary?: string;
  explanationText?: string;
  pathway: ResolvedPathway | null;
  alternativePathways: ResolvedPathway[];
  closestPathway: ResolvedPathway | null;
  ecosystemResources?: ResolvedResource[];
  onTryAgain: () => void;
  onOpenGuided: () => void;
}

function pathwayHref(slug: string, entryStepId?: string): string {
  return entryStepId ? `/pathways/${slug}/${entryStepId}` : `/pathways/${slug}`;
}

/** Opens the exploration when there is one, unless a later step fits the reader better. */
function recommendedPathwayHref(
  pathway: ResolvedPathway,
  recommendation: PathwayRecommendation,
): string {
  const stepId =
    recommendation.entryStepId ??
    contentRepository.resolveEntryStepId(pathway.id, { completedFoundation: true });
  const startsAtFirstStep =
    !stepId || stepId === contentRepository.resolveDefaultEntryStepId(pathway.id);

  return startsAtFirstStep && hasExploration(pathway.id)
    ? buildExplorationHref(pathway.slug)
    : pathwayHref(pathway.slug, stepId);
}

function directionLabel(
  directionId: string | null,
  t: (key: string) => string,
): string | null {
  if (!directionId) return null;
  const key = `discovery.recommendation.direction.${directionId}`;
  const translated = t(key);
  return translated === key ? directionId.toUpperCase() : translated;
}

function PathwayMeta({
  stepCount,
  directionId,
  t,
}: {
  stepCount: number;
  directionId: string | null;
  t: (key: string, options?: Record<string, unknown>) => string;
}) {
  const direction = directionLabel(directionId, t);
  return (
    <p className="recommendation-pathway-meta type-support text-[var(--color-text-muted)]">
      {direction ? `${direction} · ` : ""}
      {t("discovery.recommendation.stepCount", { count: stepCount })}
    </p>
  );
}

function PrimaryPathwayCard({
  pathway,
  recommendation,
  locale,
  explanationText,
  t,
}: {
  pathway: ResolvedPathway;
  recommendation: PathwayRecommendation;
  locale: string;
  explanationText?: string;
  t: (key: string) => string;
}) {
  const steps = contentRepository.getPathwaySteps(pathway.id, locale);
  const href = recommendedPathwayHref(pathway, recommendation);

  return (
    <div className="recommendation-primary">
      <h4 className="recommendation-pathway-title type-item-title text-[var(--color-text-primary)]">
        {pathway.title}
      </h4>
      {explanationText ? (
        <p className="recommendation-pathway-reason type-body mt-3 text-[var(--color-text-secondary)]">
          {explanationText}
        </p>
      ) : pathway.expectedOutcome ? (
        <p className="recommendation-pathway-reason type-body mt-3 text-[var(--color-text-secondary)]">
          {pathway.expectedOutcome}
        </p>
      ) : null}
      <PathwayMeta
        stepCount={steps.length}
        directionId={recommendation.directionId}
        t={t}
      />
      <div className="mt-6">
        <Link to={href} className="btn-primary inline-flex items-center gap-2">
          {t("discovery.recommendation.startThisPathway")}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function AlternativePathwayRow({ pathway }: { pathway: ResolvedPathway }) {
  const href = pathwayHref(pathway.slug);
  return (
    <Link to={href} className="recommendation-alt-row group">
      <span className="recommendation-alt-row__title type-body font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-brand-text)]">
        {pathway.title}
      </span>
      {pathway.description ? (
        <span className="recommendation-alt-row__desc type-support text-[var(--color-text-secondary)]">
          {pathway.description}
        </span>
      ) : null}
      <ArrowRight
        size={16}
        aria-hidden="true"
        className="recommendation-alt-row__icon text-[var(--color-accent)]"
      />
    </Link>
  );
}

function ClosestPathwayRow({
  pathway,
  recommendation,
  t,
}: {
  pathway: ResolvedPathway;
  recommendation: PathwayRecommendation;
  t: (key: string) => string;
}) {
  const href = recommendedPathwayHref(pathway, recommendation);
  return (
    <div className="recommendation-closest">
      <AlternativePathwayRow pathway={pathway} />
      <Link
        to={href}
        className="type-body mt-3 inline-flex items-center gap-1.5 font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline"
      >
        {t("discovery.startPathway")}
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

export function RecommendationPanel({
  recommendation,
  locale,
  interpretationSummary,
  explanationText,
  pathway,
  alternativePathways,
  closestPathway,
  ecosystemResources = [],
  onTryAgain,
  onOpenGuided,
}: RecommendationPanelProps) {
  const { t } = useTranslation();
  const matchState = recommendation.matchState;
  const panelTitle = t(getRecommendationPanelTitleKey(matchState));
  const matchLabel = t(getRecommendationMatchLabelKey(matchState));
  const direction = directionLabel(recommendation.directionId, t);

  if (matchState === "unknown" || recommendation.status === "unknown") {
    return (
      <div className="recommendation-panel" role="region" aria-live="polite">
        <h3 className="recommendation-panel__title type-section-title">
          {t("discovery.panelUnknownTitle")}
        </h3>
        <p className="type-body mt-3 text-[var(--color-text-secondary)]">
          {t("discovery.panelUnknownBody")}
        </p>
        <div className="recommendation-panel__actions mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn-primary" onClick={onOpenGuided}>
            {t("discovery.openGuided")}
          </button>
          <Link to="/pathways" className="btn-secondary inline-flex">
            {t("pathwayLibrary.seeAllPathways")}
          </Link>
        </div>
      </div>
    );
  }

  if (recommendation.status === "direction_pending" && !pathway && !closestPathway) {
    return (
      <div className="recommendation-panel" role="region" aria-live="polite">
        <h3 className="recommendation-panel__title type-section-title">
          {t("direction.panelPendingTitle")}
        </h3>
        {interpretationSummary ? (
          <p className="recommendation-panel__summary type-body mt-4 text-[var(--color-text-secondary)]">
            {interpretationSummary}
          </p>
        ) : null}
        {explanationText ? (
          <p className="type-body mt-3 text-[var(--color-text-secondary)]">
            {explanationText}
          </p>
        ) : null}
        <div className="recommendation-panel__actions mt-8">
          <button type="button" className="btn-secondary" onClick={onTryAgain}>
            {t("discovery.tryAnotherGoal")}
          </button>
        </div>
      </div>
    );
  }

  const showPrimary = pathway && recommendation.status === "available";
  const showResources =
    ecosystemResources.length > 0 &&
    (matchState === "no_direct_pathway" || recommendation.status === "direction_route");
  const showClosest =
    !showPrimary &&
    closestPathway &&
    (matchState === "closest_available" || matchState === "no_direct_pathway");

  return (
    <div
      className="recommendation-panel"
      role="region"
      aria-live="polite"
      aria-label={panelTitle}
    >
      {interpretationSummary ? (
        <p className="recommendation-panel__summary type-body text-[var(--color-text-secondary)]">
          {interpretationSummary}
        </p>
      ) : null}

      <div className={interpretationSummary ? "mt-6" : ""}>
        <p className="recommendation-panel__eyebrow type-label text-[var(--color-brand-text)]">
          {panelTitle}
        </p>
        <div className="recommendation-panel__match-row mt-2 flex flex-wrap items-center gap-2">
          <span className="recommendation-match-badge">{matchLabel}</span>
          {direction ? (
            <span className="recommendation-direction-badge">{direction}</span>
          ) : null}
        </div>
      </div>

      {showPrimary ? (
        <div className="recommendation-panel__primary mt-6">
          <PrimaryPathwayCard
            pathway={pathway}
            recommendation={recommendation}
            locale={locale}
            explanationText={explanationText}
            t={t}
          />
        </div>
      ) : null}

      {showResources ? (
        <section
          className="recommendation-panel__resources mt-8"
          aria-labelledby="rec-resources"
        >
          <h4
            id="rec-resources"
            className="recommendation-panel__section-title type-label text-[var(--color-text-muted)]"
          >
            {t("discovery.recommendation.helpfulResources")}
          </h4>
          {explanationText && !showPrimary ? (
            <p className="type-body mt-3 text-[var(--color-text-secondary)]">
              {explanationText}
            </p>
          ) : null}
          <ul className="mt-4 grid gap-3 p-0 list-none sm:grid-cols-2">
            {ecosystemResources.map((resource) => (
              <li key={resource.id}>
                <StepResourceCard resource={resource} variant="row" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {showClosest ? (
        <section
          className="recommendation-panel__closest mt-8"
          aria-labelledby="rec-closest"
        >
          <h4
            id="rec-closest"
            className="recommendation-panel__section-title type-label text-[var(--color-text-muted)]"
          >
            {t("discovery.recommendation.closestPathway")}
          </h4>
          {!showResources && explanationText ? (
            <p className="type-body mt-3 text-[var(--color-text-secondary)]">
              {explanationText}
            </p>
          ) : null}
          <div className="mt-4">
            <ClosestPathwayRow
              pathway={closestPathway}
              recommendation={recommendation}
              t={t}
            />
          </div>
        </section>
      ) : null}

      {showPrimary && alternativePathways.length > 0 ? (
        <section
          className="recommendation-panel__alternatives mt-8"
          aria-labelledby="rec-also"
        >
          <h4
            id="rec-also"
            className="recommendation-panel__section-title type-label text-[var(--color-text-muted)]"
          >
            {t("discovery.recommendation.alsoRelevant")}
          </h4>
          <div className="mt-3 grid gap-2">
            {alternativePathways.map((alt) => (
              <AlternativePathwayRow key={alt.id} pathway={alt} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="recommendation-panel__footer mt-8">
        <Link
          to="/pathways"
          className="recommendation-view-all type-body inline-flex items-center gap-1.5 font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline"
        >
          {t("pathwayLibrary.seeAllPathways")}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
