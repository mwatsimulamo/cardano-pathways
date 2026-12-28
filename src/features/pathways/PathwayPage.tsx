import { Link, Navigate, useNavigate, useParams } from "react-router";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/app/use-page-meta";
import { contentRepository } from "@/integrations/git-content/loader";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";
import { PathwaySidebar } from "@/shared/ui/PathwaySidebar";
import { resolvePathwayDirectionId } from "@/features/pathways/resolve-pathway-direction";
import { ExplorationInvite } from "@/features/explorations/ExplorationInvite";
import { PathwayOverview } from "@/features/pathways/PathwayOverview";
import { PathwayStepSection } from "@/features/pathways/PathwayStepSection";
import { PathwayMobileNav } from "@/features/pathways/PathwayMobileNav";
import { PathwaySharedResourcesSection } from "@/features/pathways/PathwaySharedResourcesSection";
import { PathwayCheckpointSection } from "@/features/pathways/PathwayCheckpointSection";
import { PathwayCompletionSection } from "@/features/pathways/PathwayCompletionSection";
import { usePathwayScrollSpy } from "@/features/pathways/hooks/usePathwayScrollSpy";
import type { PathwayRecommendation } from "../../../content/schemas/content";
import { loadUserContext } from "@/domain/navigation/user-context-session";

export function PathwayPage() {
  const { slug, stepId } = useParams<{ slug: string; stepId?: string }>();
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [exitRecommendation, setExitRecommendation] =
    useState<PathwayRecommendation | null>(null);

  const pathway = slug ? contentRepository.getPathway(slug, locale) : null;
  usePageMeta(pathway?.title, pathway?.description);
  const steps = pathway ? contentRepository.getPathwaySteps(pathway.id, locale) : [];
  const storedContext = loadUserContext();
  const checkpoint = pathway
    ? contentRepository.getResolvedPathwayCheckpoint(pathway.id, locale)
    : null;

  const hasPathwayOutcome = steps.some((step) =>
    contentRepository.isPathwayOutcomeStep(pathway?.id ?? "", step.id),
  );

  const sectionIds = useMemo(() => {
    const ids = ["overview", ...steps.map((step) => step.id)];
    if (checkpoint) ids.push("checkpoint");
    if (hasPathwayOutcome) ids.push("completion");
    return ids;
  }, [checkpoint, hasPathwayOutcome, steps]);

  const scrollTargetId =
    stepId && steps.some((step) => step.id === stepId) ? stepId : undefined;

  const handleActiveChange = useCallback(
    (sectionId: string) => {
      if (!slug) return;
      if (sectionId === "overview") {
        navigate(`/pathways/${slug}`, { replace: true });
        return;
      }
      if (sectionId === "checkpoint" || sectionId === "completion") {
        return;
      }
      navigate(`/pathways/${slug}/${sectionId}`, { replace: true });
    },
    [navigate, slug],
  );

  const { activeSectionId, registerSection, scrollToSection } = usePathwayScrollSpy({
    sectionIds,
    initialSectionId: scrollTargetId,
    onActiveChange: handleActiveChange,
  });

  if (!slug) {
    return <Navigate to="/" replace />;
  }

  if (!pathway) {
    return <NotFoundPage kind="pathway" />;
  }

  if (stepId && !steps.some((step) => step.id === stepId)) {
    return <Navigate to={`/pathways/${slug}`} replace />;
  }

  const activeStepIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === activeSectionId),
  );
  const mobileIndex = activeSectionId === "overview" ? 0 : activeStepIndex;

  const handleStartReading = () => {
    const firstStep = steps[0];
    if (firstStep) scrollToSection(firstStep.id);
  };

  return (
    <div
      className="pathway-reading-page layout-page px-4 py-10 sm:px-8 sm:py-14"
      data-direction={resolvePathwayDirectionId(pathway.id) ?? "foundation"}
    >
      <PathwayMobileNav
        steps={steps}
        activeSectionId={activeSectionId}
        activeIndex={mobileIndex}
        open={mobileNavOpen}
        onToggle={() => setMobileNavOpen((open) => !open)}
        onSelect={scrollToSection}
      />

      <div className="pathway-reading-layout mt-4 lg:mt-0">
        <PathwaySidebar
          pathway={pathway}
          steps={steps}
          activeSectionId={activeSectionId}
          onSelectSection={scrollToSection}
        />

        <article className="pathway-reading-main min-w-0">
          <PathwayOverview
            pathway={pathway}
            steps={steps}
            locale={locale}
            registerRef={registerSection}
            onStartReading={handleStartReading}
          />

          <div className="pathway-reading-steps">
            {steps.map((step, index) => (
              <PathwayStepSection
                key={step.id}
                step={step}
                index={index}
                pathway={pathway}
                locale={locale}
                userContext={storedContext}
                registerRef={registerSection}
                exitRecommendation={exitRecommendation}
                onExitRecommendation={setExitRecommendation}
              />
            ))}
          </div>

          <PathwaySharedResourcesSection
            pathway={pathway}
            steps={steps}
            locale={locale}
          />

          <ExplorationInvite
            pathwayId={pathway.id}
            slug={pathway.slug}
            onSkip={() => scrollToSection(checkpoint ? "checkpoint" : "completion")}
          />

          {checkpoint ? (
            <PathwayCheckpointSection
              checkpoint={checkpoint}
              registerRef={registerSection}
              onContinue={() => scrollToSection("completion")}
            />
          ) : null}

          {hasPathwayOutcome ? (
            <PathwayCompletionSection
              pathway={pathway}
              locale={locale}
              registerRef={registerSection}
            />
          ) : null}

          <footer className="pathway-reading-footer mt-16 border-t border-[var(--color-border)] pt-8">
            <Link
              to="/pathways"
              className="type-body inline-flex font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline"
            >
              {t("pathwayLibrary.seeAllPathways")}
            </Link>
          </footer>
        </article>
      </div>
    </div>
  );
}
