import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import type {
  PathwayRecommendation,
  ResolvedPathway,
  ResolvedResource,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import { StepResourceCard } from "@/shared/ui/StepResourceCard";

interface RecommendationPanelProps {
  recommendation: PathwayRecommendation;
  reasonText: string;
  fallbackHint: string;
  interpretationSummary?: string;
  pathway: ResolvedPathway | null;
  fallbackPathway: ResolvedPathway | null;
  ecosystemResources?: ResolvedResource[];
  onTryAgain: () => void;
  onOpenGuided: () => void;
}

function pathwayHref(slug: string, entryStepId?: string): string {
  return entryStepId ? `/pathways/${slug}/${entryStepId}` : `/pathways/${slug}`;
}

export function RecommendationPanel({
  recommendation,
  reasonText,
  fallbackHint,
  interpretationSummary,
  pathway,
  fallbackPathway,
  ecosystemResources = [],
  onTryAgain,
  onOpenGuided,
}: RecommendationPanelProps) {
  const { t } = useTranslation();

  if (recommendation.status === "available" && pathway) {
    const href = pathwayHref(
      pathway.slug,
      recommendation.entryStepId ??
        contentRepository.resolveEntryStepId(pathway.id, { completedFoundation: true }),
    );
    return (
      <div
        className="discovery-panel"
        role="region"
        aria-live="polite"
        aria-labelledby="discovery-rec-title"
      >
        <h3
          id="discovery-rec-title"
          className="type-body font-bold text-[var(--color-text-primary)]"
        >
          {t("discovery.panelSuggestedTitle")}
        </h3>
        {interpretationSummary ? (
          <p className="type-body mt-2 text-[var(--color-text-secondary)]">
            {interpretationSummary}
          </p>
        ) : null}
        <p className="type-body mt-2 text-[var(--color-text-secondary)]">
          {reasonText}
        </p>
        <p className="type-body mt-3 font-semibold text-[var(--color-text-primary)]">
          {pathway.title}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link to={href} className="btn-primary inline-flex">
            {t("discovery.startPathway")}
          </Link>
          <Link
            to="/pathways"
            className="type-body font-semibold text-[var(--color-brand)] underline-offset-2 hover:underline"
          >
            {t("pathwayLibrary.seeAllPathways")}
          </Link>
        </div>
      </div>
    );
  }

  if (recommendation.status === "direction_route" && ecosystemResources.length > 0) {
    return (
      <div
        className="discovery-panel"
        role="region"
        aria-live="polite"
        aria-labelledby="discovery-rec-direction-title"
      >
        <h3
          id="discovery-rec-direction-title"
          className="type-body font-bold text-[var(--color-text-primary)]"
        >
          {t("direction.panelRouteTitle")}
        </h3>
        {interpretationSummary ? (
          <p className="type-body mt-2 text-[var(--color-text-secondary)]">
            {interpretationSummary}
          </p>
        ) : null}
        <p className="type-body mt-2 text-[var(--color-text-secondary)]">
          {reasonText}
        </p>
        <ul className="mt-5 grid gap-4 p-0 list-none sm:grid-cols-2">
          {ecosystemResources.map((resource) => (
            <li key={resource.id} className="min-h-full">
              <StepResourceCard resource={resource} variant="row" />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (recommendation.status === "direction_pending") {
    return (
      <div
        className="discovery-panel"
        role="region"
        aria-live="polite"
        aria-labelledby="discovery-rec-pending-title"
      >
        <h3
          id="discovery-rec-pending-title"
          className="type-body font-bold text-[var(--color-text-primary)]"
        >
          {t("direction.panelPendingTitle")}
        </h3>
        <p className="type-body mt-2 text-[var(--color-text-secondary)]">
          {reasonText}
        </p>
        <div className="mt-6">
          <button type="button" className="btn-secondary" onClick={onTryAgain}>
            {t("discovery.tryAnotherGoal")}
          </button>
        </div>
      </div>
    );
  }

  if (recommendation.status === "intent_only") {
    return (
      <div
        className="discovery-panel"
        role="region"
        aria-live="polite"
        aria-labelledby="discovery-rec-intent-title"
      >
        <h3
          id="discovery-rec-intent-title"
          className="type-body font-bold text-[var(--color-text-primary)]"
        >
          {t("discovery.panelIntentOnlyTitle")}
        </h3>
        <p className="type-body mt-2 text-[var(--color-text-secondary)]">
          {reasonText}
        </p>
        {fallbackPathway && (
          <p className="type-support mt-4 text-[var(--color-text-muted)]">
            {fallbackHint}{" "}
            <Link
              to={`/pathways/${fallbackPathway.slug}`}
              className="font-semibold text-[var(--color-brand)]"
            >
              {fallbackPathway.title}
            </Link>
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-secondary" onClick={onTryAgain}>
            {t("discovery.tryAnotherGoal")}
          </button>
          {fallbackPathway && (
            <Link
              to={`/pathways/${fallbackPathway.slug}`}
              className="btn-primary inline-flex"
            >
              {t("discovery.startFallbackPathway")}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="discovery-panel"
      role="region"
      aria-live="polite"
      aria-labelledby="discovery-rec-unknown-title"
    >
      <h3
        id="discovery-rec-unknown-title"
        className="type-body font-bold text-[var(--color-text-primary)]"
      >
        {t("discovery.panelUnknownTitle")}
      </h3>
      <p className="type-body mt-2 text-[var(--color-text-secondary)]">
        {t("discovery.panelUnknownBody")}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={onOpenGuided}>
          {t("discovery.openGuided")}
        </button>
        <a href="#discovery-goals" className="btn-secondary inline-flex">
          {t("discovery.browseGoals")}
        </a>
      </div>
    </div>
  );
}
