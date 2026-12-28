import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IntentField } from "@/shared/ui/IntentField";
import { Section } from "@/shared/ui/Section";
import { SectionHeader } from "@/shared/ui/SectionHeader";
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
    interpretationSummary,
    explanationText,
    interpreting,
    clarification,
    providerUnavailable,
    submitIntent,
    submitClarification,
    submitGuided,
    clearRecommendation,
    pathwayForRecommendation,
    alternativePathways,
    closestPathway,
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
      <Section
        variant="paper"
        id="discovery"
        scrollMargin
        aria-labelledby="discovery-heading"
        className="home-discovery-section"
      >
        <div className="layout-page home-section home-discovery-layout px-4 sm:px-8">
          <SectionHeader
            eyebrow={t("discovery.sectionEyebrow")}
            title={t("discovery.sectionHeading")}
            description={t("discovery.sectionDescription")}
            titleId="discovery-heading"
            headingLevel="h2"
            wide
            size="large"
          />

          <div className="home-discovery-stage mt-10">
            <IntentField
              value={intentValue}
              onChange={setIntentValue}
              onSubmit={handleIntentSubmit}
              interpreting={interpreting}
              layout="discovery"
            />

            <div className="home-discovery-guided mt-6">
              <p className="home-discovery-guided__prompt type-body font-bold text-[var(--color-text-primary)]">
                {t("discovery.guidedPrompt")}
              </p>
              <button
                type="button"
                className="home-discovery-guided__link type-body mt-2 inline-flex font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline"
                onClick={() => {
                  clearRecommendation();
                  setGuidedOpen(true);
                }}
              >
                {t("discovery.useGuidedFinder")}
              </button>
            </div>

            {hasResultPanels ? (
              <div className="home-discovery-results mt-10" aria-live="polite">
                {interpreting ? (
                  <p className="type-support text-[var(--color-text-muted)]">
                    {t("discovery.interpreting")}
                  </p>
                ) : null}

                {clarification && !interpreting ? (
                  <ClarificationPanel
                    prompt={clarification}
                    onAnswer={(questionId, answer) =>
                      submitClarification(questionId, answer)
                    }
                    onOpenGuided={() => setGuidedOpen(true)}
                    onTryAgain={handleTryAgain}
                  />
                ) : null}

                {providerUnavailable && !interpreting ? (
                  <InterpretationFallbackPanel
                    onOpenGuided={() => setGuidedOpen(true)}
                    onTryAgain={handleTryAgain}
                  />
                ) : null}

                {recommendation && !clarification && !providerUnavailable ? (
                  <RecommendationPanel
                    recommendation={recommendation}
                    locale={locale}
                    interpretationSummary={interpretationSummary}
                    explanationText={explanationText}
                    pathway={pathwayForRecommendation}
                    alternativePathways={alternativePathways}
                    closestPathway={closestPathway}
                    ecosystemResources={ecosystemResources}
                    onTryAgain={handleTryAgain}
                    onOpenGuided={() => setGuidedOpen(true)}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </Section>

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
