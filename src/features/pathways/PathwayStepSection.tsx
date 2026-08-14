import type {
  PathwayRecommendation,
  ResolvedPathway,
  ResolvedStep,
  SupportedLocale,
  UserContext,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import { PathwayStepReadingContent } from "@/features/pathways/PathwayStepReadingContent";
import { SpecializationChoicePanel } from "@/features/pathways/SpecializationChoicePanel";
import {
  ChooseDirectionExperience,
  DirectionOutcomePanel,
} from "@/features/ecosystem/ChooseDirectionExperience";

interface PathwayStepSectionProps {
  step: ResolvedStep;
  index: number;
  pathway: ResolvedPathway;
  locale: SupportedLocale;
  userContext?: UserContext;
  registerRef: (sectionId: string, node: HTMLElement | null) => void;
  exitRecommendation: PathwayRecommendation | null;
  onExitRecommendation: (recommendation: PathwayRecommendation | null) => void;
}

export function PathwayStepSection({
  step,
  index,
  pathway,
  locale,
  userContext,
  registerRef,
  exitRecommendation,
  onExitRecommendation,
}: PathwayStepSectionProps) {
  const resources = contentRepository.getResourcesByIds(step.resourceIds, locale);
  const specializationChoice = contentRepository.getSpecializationChoice(
    pathway.id,
    step.id,
  );

  const isFoundationExit = pathway.kind === "foundation" && step.id === "next-steps";
  const isPathwayOutcome = contentRepository.isPathwayOutcomeStep(pathway.id, step.id);
  const stepLabel = `${String(index + 1).padStart(2, "0")} · ${step.title}`;

  return (
    <section
      id={`step-${step.id}`}
      data-section-id={step.id}
      ref={(node) => registerRef(step.id, node)}
      className="pathway-step-section"
      aria-labelledby={`step-title-${step.id}`}
    >
      <h2
        id={`step-title-${step.id}`}
        className="pathway-step-section__title type-page-title text-[var(--color-text-primary)]"
      >
        <span className="pathway-step-section__number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span aria-hidden="true"> · </span>
        <span className="pathway-step-section__name">{step.title}</span>
        <span className="sr-only">{stepLabel}</span>
      </h2>

      <div className="pathway-step-section__content mt-8">
        <PathwayStepReadingContent
          step={step}
          resources={resources}
          skipActionCallout={isPathwayOutcome}
        />
      </div>

      {specializationChoice ? (
        <SpecializationChoicePanel choice={specializationChoice} locale={locale} />
      ) : null}

      {isFoundationExit ? (
        <>
          <ChooseDirectionExperience
            locale={locale}
            completedFoundation
            userContext={userContext}
            onRecommendation={onExitRecommendation}
          />
          {exitRecommendation ? (
            <DirectionOutcomePanel
              recommendation={exitRecommendation}
              locale={locale}
            />
          ) : null}
        </>
      ) : null}
    </section>
  );
}
