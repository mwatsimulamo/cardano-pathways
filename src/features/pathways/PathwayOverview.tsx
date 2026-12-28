import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import type {
  ResolvedPathway,
  ResolvedStep,
  SupportedLocale,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import { resolvePathwayDirectionId } from "@/features/pathways/resolve-pathway-direction";
import {
  buildExplorationHref,
  hasExploration,
} from "@/integrations/git-content/explorations";
import { usePathwaySummary } from "@/features/pathways/hooks/usePathwaySummary";
import {
  PathwaySummaryActions,
  PathwaySummaryPanel,
} from "@/features/pathways/PathwaySummaryPanel";

interface PathwayOverviewProps {
  pathway: ResolvedPathway;
  steps: ResolvedStep[];
  locale: SupportedLocale;
  registerRef: (sectionId: string, node: HTMLElement | null) => void;
  onStartReading: () => void;
}

function pathwayKindLabel(
  kind: ResolvedPathway["kind"],
  t: (key: string) => string,
): string {
  const key = `pathway.kind.${kind}`;
  const translated = t(key);
  return translated === key ? kind : translated;
}

export function PathwayOverview({
  pathway,
  steps,
  locale,
  registerRef,
  onStartReading,
}: PathwayOverviewProps) {
  const { t } = useTranslation();
  const summaryState = usePathwaySummary(pathway.id, locale);

  const prerequisitePathway =
    pathway.prerequisites[0] != null
      ? contentRepository.getPathwayById(pathway.prerequisites[0], locale)
      : null;

  const directionId = resolvePathwayDirectionId(pathway.id);
  const directionLabel = directionId
    ? (contentRepository.getDirectionLabels(locale)[directionId]?.title ??
      directionId.toUpperCase())
    : null;

  return (
    <header
      id="pathway-overview"
      data-section-id="overview"
      ref={(node) => registerRef("overview", node)}
      className="pathway-overview"
    >
      <p className="pathway-overview__meta type-label text-[var(--color-text-muted)]">
        {pathwayKindLabel(pathway.kind, t)}
        {directionLabel ? (
          <>
            <span aria-hidden="true"> · </span>
            <span className="pathway-overview__direction">{directionLabel}</span>
          </>
        ) : null}
        <span aria-hidden="true"> · </span>
        {t("pathway.reading.stepCount", { count: steps.length })}
      </p>

      <h1 className="pathway-overview__title type-display text-[var(--color-text-primary)]">
        {pathway.title}
      </h1>

      <p className="pathway-overview__lead pathway-reading-prose type-body mt-5 text-[var(--color-text-secondary)]">
        {pathway.description}
      </p>

      {pathway.audience ? (
        <p className="pathway-overview__audience pathway-reading-prose type-support mt-4 text-[var(--color-text-muted)]">
          {pathway.audience}
        </p>
      ) : null}

      {pathway.expectedOutcome ? (
        <section
          className="pathway-overview__outcome mt-10"
          aria-labelledby="pathway-accomplish"
        >
          <h2
            id="pathway-accomplish"
            className="pathway-overview__section-label type-label"
          >
            {t("pathway.reading.whatYouAccomplish")}
          </h2>
          <p className="pathway-reading-prose type-body mt-3 text-[var(--color-text-primary)]">
            {pathway.expectedOutcome}
          </p>
        </section>
      ) : null}

      {prerequisitePathway ? (
        <section
          className="pathway-overview__prerequisite mt-10"
          aria-labelledby="pathway-before"
        >
          <h2
            id="pathway-before"
            className="pathway-overview__section-label type-label"
          >
            {t("pathway.reading.recommendedBefore")}
          </h2>
          <Link
            to={`/pathways/${prerequisitePathway.slug}`}
            className="pathway-overview__prerequisite-link type-body mt-3 inline-flex items-center gap-1.5 font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline"
          >
            {prerequisitePathway.title}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <p className="pathway-overview__prerequisite-hint type-support mt-2 text-[var(--color-text-muted)]">
            {t("pathway.reading.prerequisiteHint")}
          </p>
        </section>
      ) : null}

      <PathwaySummaryActions
        loading={summaryState.loading}
        onLoad={() => void summaryState.load()}
        onStartReading={onStartReading}
        firstStepTitle={steps[0]?.title}
        hasSummary={summaryState.summary != null}
      />

      {hasExploration(pathway.id) ? (
        <Link to={buildExplorationHref(pathway.slug)} className="exploration-link mt-3">
          {t("exploration.quizFirst")}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      ) : null}

      <PathwaySummaryPanel
        loading={summaryState.loading}
        error={summaryState.error}
        summary={summaryState.summary}
        onLoad={() => void summaryState.load()}
        layout="overview"
      />
    </header>
  );
}
