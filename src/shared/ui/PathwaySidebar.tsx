import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import type { ResolvedPathway, ResolvedStep } from "../../../content/schemas/content";
import { PathwayScrollNav } from "@/shared/ui/PathwayScrollNav";

interface PathwaySidebarProps {
  pathway: ResolvedPathway;
  steps: ResolvedStep[];
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}

export function PathwaySidebar({
  pathway,
  steps,
  activeSectionId,
  onSelectSection,
}: PathwaySidebarProps) {
  const { t } = useTranslation();

  const activeStep = steps.find((step) => step.id === activeSectionId);
  const sectionLabel =
    activeSectionId === "overview"
      ? t("pathway.reading.pathwayOverview")
      : activeStep?.title;

  return (
    <aside className="pathway-reading-sidebar lg:sticky lg:top-24 lg:self-start">
      <Link
        to="/pathways"
        className="type-body inline-flex items-center gap-1.5 text-[var(--color-text-secondary)] no-underline hover:text-[var(--color-brand-text)]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {t("pathway.backToPathways")}
      </Link>

      <header className="mt-8 border-b border-[var(--color-border)] pb-5">
        <p className="type-label text-[var(--color-text-muted)]">
          {t("pathway.reading.currentSection")}
        </p>
        <h2 className="type-item-title mt-2 text-[var(--color-text-primary)]">
          {pathway.title}
        </h2>
        {sectionLabel ? (
          <p
            className="type-meta mt-3 text-[var(--color-text-muted)]"
            aria-live="polite"
          >
            {sectionLabel}
          </p>
        ) : null}
      </header>

      <div className="mt-6 hidden lg:block">
        <PathwayScrollNav
          steps={steps}
          activeSectionId={activeSectionId}
          onSelect={onSelectSection}
          showOverview
          overviewLabel={t("pathway.reading.pathwayOverview")}
        />
      </div>
    </aside>
  );
}
