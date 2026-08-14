import { Link, Navigate, useParams } from "react-router";

import { ArrowLeft, ArrowRight } from "lucide-react";

import { useTranslation } from "react-i18next";

import { contentRepository } from "@/integrations/git-content/loader";

import { PathwaySidebar } from "@/shared/ui/PathwaySidebar";

import { PathwayStepNav } from "@/shared/ui/PathwayStepNav";

import { WhyItMattersBlock } from "@/shared/ui/WhyItMattersBlock";

import { ActionBlock } from "@/shared/ui/ActionBlock";

import { PathwayResourcesPanel } from "@/shared/ui/PathwayResourcesPanel";

import { Button } from "@/shared/ui/Button";

import {
  ChooseDirectionExperience,
  DirectionOutcomePanel,
} from "@/features/ecosystem/ChooseDirectionExperience";

import { PathwayOutcomePanel } from "@/features/ecosystem/PathwayOutcomePanel";

import { SpecializationChoicePanel } from "@/features/pathways/SpecializationChoicePanel";

import { PathwayPrerequisitePanel } from "@/features/pathways/PathwayPrerequisitePanel";

import type { PathwayRecommendation } from "../../../content/schemas/content";

import { useState } from "react";

import { loadUserContext } from "@/domain/navigation/user-context-session";

export function PathwayPage() {
  const { slug, stepId } = useParams<{ slug: string; stepId?: string }>();

  const { t, i18n } = useTranslation();

  const locale = i18n.language;

  const [exitRecommendation, setExitRecommendation] =
    useState<PathwayRecommendation | null>(null);

  if (!slug) {
    return <Navigate to="/" replace />;
  }

  const pathway = contentRepository.getPathway(slug, locale);

  if (!pathway) {
    return (
      <div className="layout-page px-4 py-12 sm:px-8">
        <p className="type-body">{t("pathway.notFound")}</p>

        <Link to="/" className="type-body mt-4 inline-block">
          {t("pathway.returnHome")}
        </Link>
      </div>
    );
  }

  const steps = contentRepository.getPathwaySteps(pathway.id, locale);

  const storedContext = loadUserContext();

  const defaultEntryStepId = contentRepository.resolveEntryStepId(
    pathway.id,
    storedContext,
  );

  const activeStepId = stepId ?? defaultEntryStepId ?? steps[0]?.id;

  const currentStep = steps.find((step) => step.id === activeStepId);

  if (!currentStep) {
    return <Navigate to={`/pathways/${slug}/${steps[0]?.id}`} replace />;
  }

  const currentIndex = steps.findIndex((step) => step.id === currentStep.id);

  const previousStep = currentIndex > 0 ? steps[currentIndex - 1] : null;

  const nextStep =
    currentStep.nextStepId !== null
      ? steps.find((step) => step.id === currentStep.nextStepId)
      : null;

  const resources = contentRepository.getResourcesByIds(
    currentStep.resourceIds,
    locale,
  );

  const isFoundationExit =
    pathway.kind === "foundation" && currentStep.id === "next-steps";

  const isPathwayOutcome = contentRepository.isPathwayOutcomeStep(
    pathway.id,
    currentStep.id,
  );

  const specializationChoice = contentRepository.getSpecializationChoice(
    pathway.id,
    currentStep.id,
  );

  const prerequisiteIds = pathway.prerequisites;

  return (
    <div className="layout-page px-4 py-10 sm:px-8 sm:py-14">
      <div className="grid gap-8 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-12 2xl:grid-cols-[16rem_minmax(0,1fr)]">
        <PathwaySidebar
          pathway={pathway}

          steps={steps}

          currentStepId={currentStep.id}

          pathwaySlug={slug}

          currentIndex={currentIndex}
        />

        <article className="min-w-0">
          <div className="lg:hidden">
            <PathwayStepNav
              steps={steps}
              currentStepId={currentStep.id}
              pathwaySlug={slug}
            />
          </div>

          <p className="tag-pill mt-4 lg:mt-0">
            {t("pathway.stepOf", { current: currentIndex + 1, total: steps.length })}
          </p>

          <section aria-labelledby="step-title" className="mt-6">
            <h2
              id="step-title"
              className="type-page-title max-w-3xl text-[var(--color-text-primary)]"
            >
              {currentStep.title}
            </h2>

            <div className="prose-width mt-6 space-y-5">
              {currentStep.body.split("\n\n").map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}

                  className="text-reading type-body text-[var(--color-text-primary)]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          <WhyItMattersBlock
            title={t("pathway.whyItMatters")}
            content={currentStep.whyItMatters}
          />

          <ActionBlock title={t("pathway.yourAction")} action={currentStep.action} />

          <PathwayResourcesPanel resources={resources} />

          {prerequisiteIds.length > 0 && currentIndex === 0 && (
            <PathwayPrerequisitePanel
              prerequisiteIds={prerequisiteIds}
              locale={locale}
            />
          )}

          {specializationChoice && (
            <SpecializationChoicePanel choice={specializationChoice} locale={locale} />
          )}

          {isFoundationExit && (
            <>
              <ChooseDirectionExperience
                locale={locale}

                completedFoundation

                userContext={storedContext}

                onRecommendation={setExitRecommendation}
              />

              {exitRecommendation && (
                <DirectionOutcomePanel
                  recommendation={exitRecommendation}
                  locale={locale}
                />
              )}
            </>
          )}

          {isPathwayOutcome && (
            <PathwayOutcomePanel pathwayId={pathway.id} locale={locale} />
          )}

          <nav
            aria-label="Step navigation"

            className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-10"
          >
            {previousStep ? (
              <Link
                to={`/pathways/${slug}/${previousStep.id}`}
                className="btn-secondary min-h-11 px-4"
              >
                <span className="inline-flex items-center gap-2">
                  <ArrowLeft size={16} aria-hidden="true" />

                  {t("pathway.previous")}
                </span>
              </Link>
            ) : (
              <span />
            )}

            {nextStep ? (
              <Button to={`/pathways/${slug}/${nextStep.id}`}>
                <span className="inline-flex items-center gap-2">
                  {t("pathway.next")}

                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Button>
            ) : (
              <Button to="/">{t("pathway.exit")}</Button>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
