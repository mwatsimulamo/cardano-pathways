import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { PathwaySummaryResult } from "../../../content/schemas/pathway-summary";

interface PathwaySummaryContentProps {
  summary: PathwaySummaryResult;
}

export function PathwaySummaryContent({ summary }: PathwaySummaryContentProps) {
  const { t } = useTranslation();

  return (
    <section
      className="pathway-summary-panel mt-8"
      aria-labelledby="pathway-summary-title"
    >
      <h3
        id="pathway-summary-title"
        className="pathway-summary-panel__title type-label text-[var(--color-brand-text)]"
      >
        {t("pathway.summaryAtAGlance")}
      </h3>
      <p className="pathway-summary-panel__overview pathway-reading-prose type-body mt-4 text-[var(--color-text-primary)]">
        {summary.overview}
      </p>

      <h4 className="pathway-summary-panel__subtitle type-label mt-8 text-[var(--color-text-muted)]">
        {t("pathway.summaryYouWillExplore")}
      </h4>
      <ul className="pathway-summary-panel__list mt-4 space-y-2 p-0 list-none">
        {summary.youWillExplore.map((item) => (
          <li
            key={item}
            className="pathway-summary-panel__list-item type-body text-[var(--color-text-primary)]"
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

interface PathwaySummaryPanelProps {
  loading: boolean;
  error: boolean;
  summary: PathwaySummaryResult | null;
  onLoad: () => void;
  layout?: "default" | "overview";
}

export function PathwaySummaryPanel({
  loading,
  error,
  summary,
  onLoad,
  layout = "default",
}: PathwaySummaryPanelProps) {
  const { t } = useTranslation();

  const triggerClassName =
    layout === "overview"
      ? "btn-secondary pathway-overview__summary-trigger"
      : "pathway-summary-block__trigger type-body font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline";

  return (
    <div
      className={
        layout === "overview" ? "pathway-summary-inline" : "pathway-summary-block mt-10"
      }
    >
      {layout !== "overview" && !summary && !error ? (
        <button
          type="button"
          className={triggerClassName}
          onClick={onLoad}
          disabled={loading}
        >
          {loading ? t("pathway.summaryLoading") : t("pathway.summarizePathway")}
        </button>
      ) : null}

      {error ? (
        <p className="type-support mt-3 text-[var(--color-text-muted)]">
          {t("pathway.summaryUnavailable")}
        </p>
      ) : null}

      {summary ? <PathwaySummaryContent summary={summary} /> : null}
    </div>
  );
}

export function PathwaySummaryActions({
  loading,
  onLoad,
  onStartReading,
  firstStepTitle,
  hasSummary,
}: {
  loading: boolean;
  onLoad: () => void;
  onStartReading: () => void;
  firstStepTitle?: string;
  hasSummary?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className="pathway-overview__actions">
      <button
        type="button"
        className="btn-primary gap-2 pathway-overview__start"
        onClick={onStartReading}
      >
        {t("pathway.reading.startReading")}
        <span aria-hidden="true"> ↓</span>
        {firstStepTitle ? <span className="sr-only">: {firstStepTitle}</span> : null}
      </button>
      {!hasSummary ? (
        <button
          type="button"
          className="btn-secondary pathway-overview__summary-trigger"
          onClick={onLoad}
          disabled={loading}
        >
          {loading ? t("pathway.summaryLoading") : t("pathway.summarizePathway")}
        </button>
      ) : null}
    </div>
  );
}

export function PathwayBrowseAllLink() {
  const { t } = useTranslation();

  return (
    <Link
      to="/pathways"
      className="pathway-outcome-browse type-body mt-8 inline-flex items-center gap-1.5 font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline"
    >
      {t("pathway.reading.browseAllPathways")}
      <ArrowRight size={14} aria-hidden="true" />
    </Link>
  );
}
