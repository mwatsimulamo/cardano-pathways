import { useTranslation } from "react-i18next";
import type {
  ResolvedPathway,
  SupportedLocale,
} from "../../../content/schemas/content";
import { PathwayOutcomePanel } from "@/features/ecosystem/PathwayOutcomePanel";
import { PathwayBrowseAllLink } from "@/features/pathways/PathwaySummaryPanel";

interface PathwayCompletionSectionProps {
  pathway: ResolvedPathway;
  locale: SupportedLocale;
  registerRef?: (sectionId: string, node: HTMLElement | null) => void;
}

export function PathwayCompletionSection({
  pathway,
  locale,
  registerRef,
}: PathwayCompletionSectionProps) {
  const { t } = useTranslation();

  return (
    <section
      id="pathway-completion"
      data-section-id="completion"
      ref={(node) => registerRef?.("completion", node)}
      className="pathway-completion-section"
      aria-labelledby="pathway-completion-title"
    >
      <p className="pathway-completion-section__eyebrow type-label text-[var(--color-brand-text)]">
        {t("pathway.reading.pathwayComplete")}
      </p>
      <h2
        id="pathway-completion-title"
        className="pathway-completion-section__title type-page-title mt-3 text-[var(--color-text-primary)]"
      >
        {pathway.title}
      </h2>
      {pathway.expectedOutcome ? (
        <p className="pathway-reading-prose type-body mt-4 text-[var(--color-text-secondary)]">
          {pathway.expectedOutcome}
        </p>
      ) : null}
      <PathwayOutcomePanel pathwayId={pathway.id} locale={locale} variant="explore" />
      <PathwayBrowseAllLink />
    </section>
  );
}
