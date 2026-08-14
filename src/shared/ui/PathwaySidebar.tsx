import { ArrowLeft, BookOpen } from "lucide-react";

import { Link } from "react-router";

import { useTranslation } from "react-i18next";

import type { ResolvedPathway, ResolvedStep } from "../../../content/schemas/content";

import { PathMiniTrack } from "@/shared/ui/PathMiniTrack";

import { PathwayStepNav } from "@/shared/ui/PathwayStepNav";

interface PathwaySidebarProps {
  pathway: ResolvedPathway;

  steps: ResolvedStep[];

  currentStepId: string;

  pathwaySlug: string;

  currentIndex: number;
}

export function PathwaySidebar({
  pathway,

  steps,

  currentStepId,

  pathwaySlug,

  currentIndex,
}: PathwaySidebarProps) {
  const { t } = useTranslation();

  const firstStepId = steps[0]?.id;

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <Link
        to="/pathways"

        className="type-body inline-flex items-center gap-1.5 text-[var(--color-text-secondary)] no-underline hover:text-[var(--color-brand)]"
      >
        <ArrowLeft size={16} aria-hidden="true" />

        {t("pathway.backToPathways")}
      </Link>

      <header className="mt-8 border-b border-[var(--color-border)] pb-6">
        <h1 className="type-section-title text-[var(--color-text-primary)]">
          {pathway.title}
        </h1>

        <p className="type-support mt-3 text-[var(--color-text-secondary)]">
          {pathway.description}
        </p>

        {pathway.expectedOutcome && (
          <p className="type-support mt-4 text-[var(--color-text-primary)]">
            <span className="font-bold">{t("pathway.expectedOutcome")}: </span>

            {pathway.expectedOutcome}
          </p>
        )}
      </header>

      <div className="mt-6">
        <p className="type-meta text-[var(--color-text-muted)]">
          {t("pathway.stepOf", { current: currentIndex + 1, total: steps.length })}
        </p>

        <div className="mt-3">
          <PathMiniTrack stepCount={steps.length} currentIndex={currentIndex} compact />
        </div>
      </div>

      <div className="mt-8 hidden lg:block">
        <PathwayStepNav
          steps={steps}
          currentStepId={currentStepId}
          pathwaySlug={pathwaySlug}
        />
      </div>

      {firstStepId && (
        <Link
          to={`/pathways/${pathwaySlug}/${firstStepId}`}

          className="btn-secondary mt-8 hidden w-full lg:inline-flex"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen size={16} aria-hidden="true" />

            {t("pathway.overview")}
          </span>
        </Link>
      )}
    </aside>
  );
}
