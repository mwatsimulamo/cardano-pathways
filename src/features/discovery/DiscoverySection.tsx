import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { IntentField } from "@/shared/ui/IntentField";
import { Section } from "@/shared/ui/Section";
import { HomeHeroBanner } from "@/features/home/HomeHeroBanner";
import { GuidedPathwayFinder } from "./GuidedPathwayFinder";
import { RecommendationPanel } from "./RecommendationPanel";
import { InterpretationFallbackPanel } from "./InterpretationFallbackPanel";
import { ClarificationPanel } from "./ClarificationPanel";
import { useDiscoveryRecommendation } from "./useDiscoveryRecommendation";

export function DiscoverySection() {
  const { t } = useTranslation();
  const [intentValue, setIntentValue] = useState("");
  const [guidedOpen, setGuidedOpen] = useState(false);

  const {
    recommendation,
    reasonText,
    fallbackHint,
    interpretationSummary,
    interpreting,
    clarification,
    providerUnavailable,
    submitIntent,
    submitClarification,
    submitGuided,
    clearRecommendation,
    pathwayForRecommendation,
    fallbackPathway,
    ecosystemResources,
    locale,
  } = useDiscoveryRecommendation();

  const handleIntentSubmit = async () => {
    if (!intentValue.trim() || interpreting) return;
    await submitIntent(intentValue);
  };

  const handleTryAgain = () => {
    clearRecommendation();
    setIntentValue("");
  };

  const hasResultPanels =
    interpreting ||
    clarification ||
    providerUnavailable ||
    (recommendation && !clarification && !providerUnavailable);

  return (
    <>
      <HomeHeroBanner>
        <div className="home-hero-banner__copy" aria-labelledby="discovery-heading">
          <p className="section-eyebrow text-[var(--color-accent)]">
            {t("home.heroEyebrow")}
          </p>

          <h1
            id="discovery-heading"
            className="type-display home-hero-title mt-4 text-white"
          >
            {t("home.introTitleLead")}{" "}
            <span className="text-[var(--color-accent)]">
              {t("home.introTitleHighlight")}
            </span>
          </h1>

          <p className="home-hero-banner__lead mt-5 text-white/90">
            <Trans
              i18nKey="home.heroDescription"
              components={{
                bold: <strong className="font-bold text-white" />,
              }}
            />
          </p>

          <div className="intent-field-hero mt-8 w-full">
            <IntentField
              value={intentValue}
              onChange={setIntentValue}
              onSubmit={handleIntentSubmit}
              interpreting={interpreting}
              showProminentSubmit
              resultSummary={
                interpreting
                  ? undefined
                  : recommendation
                    ? recommendation.status === "available"
                      ? t("discovery.resultAvailable")
                      : recommendation.status === "direction_route"
                        ? t("direction.resultRoute")
                        : recommendation.status === "direction_pending"
                          ? t("direction.resultPending")
                          : recommendation.status === "intent_only"
                            ? t("discovery.resultIntentOnly")
                            : t("discovery.resultUnknown")
                    : undefined
              }
            />
          </div>

          <div className="home-hero-secondary mt-6">
            <span className="type-support text-white/70">
              {t("discovery.sectionHelp")}
            </span>
            <button
              type="button"
              className="type-body font-bold text-white underline-offset-2 hover:underline"
              onClick={() => setGuidedOpen(true)}
            >
              {t("discovery.helpMeFindPathway")} →
            </button>
          </div>
        </div>
      </HomeHeroBanner>

      {hasResultPanels && (
        <Section variant="canvas" className="home-hero-results" aria-live="polite">
          <div className="layout-page px-4 py-8 sm:px-8 sm:py-10">
            <div className="mx-auto max-w-2xl">
              {interpreting && (
                <p className="type-support text-[var(--color-text-muted)]">
                  {t("discovery.interpreting")}
                </p>
              )}

              {clarification && !interpreting && (
                <ClarificationPanel
                  prompt={clarification}
                  onAnswer={(questionId, answer) =>
                    submitClarification(questionId, answer)
                  }
                  onOpenGuided={() => setGuidedOpen(true)}
                  onTryAgain={handleTryAgain}
                />
              )}

              {providerUnavailable && !interpreting && (
                <InterpretationFallbackPanel
                  onOpenGuided={() => setGuidedOpen(true)}
                  onTryAgain={handleTryAgain}
                />
              )}

              {recommendation && !clarification && !providerUnavailable && (
                <RecommendationPanel
                  recommendation={recommendation}
                  reasonText={reasonText}
                  fallbackHint={fallbackHint}
                  interpretationSummary={interpretationSummary}
                  pathway={pathwayForRecommendation}
                  fallbackPathway={fallbackPathway}
                  ecosystemResources={ecosystemResources}
                  onTryAgain={handleTryAgain}
                  onOpenGuided={() => setGuidedOpen(true)}
                />
              )}
            </div>
          </div>
        </Section>
      )}

      <GuidedPathwayFinder
        open={guidedOpen}
        locale={locale}
        onClose={() => setGuidedOpen(false)}
        onComplete={(answers) => {
          submitGuided(answers);
          setGuidedOpen(false);
        }}
      />
    </>
  );
}
