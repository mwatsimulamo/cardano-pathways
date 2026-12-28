import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IntentField } from "@/shared/ui/IntentField";
import { Section } from "@/shared/ui/Section";
import { HomeHeroSection } from "@/features/home/HomeHeroSection";
import { GuidedPathwayFinder } from "./GuidedPathwayFinder";
import { RecommendationPanel } from "./RecommendationPanel";
import { InterpretationFallbackPanel } from "./InterpretationFallbackPanel";
import { ClarificationPanel } from "./ClarificationPanel";
import { useDiscoveryRecommendation } from "./useDiscoveryRecommendation";

/** Example goals. Each text matches a catalog alias, so no AI call is needed. */
const SUGGESTION_KEYS = ["understand", "stake", "build", "govern"] as const;

/** Home hero with the goal search, followed by its recommendation when there is one. */
export function DiscoverySection() {
  const { t } = useTranslation();
  const [intentValue, setIntentValue] = useState("");
  const [guidedOpen, setGuidedOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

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

  const handleSuggestion = (text: string) => {
    if (interpreting) return;
    setIntentValue(text);
    void submitIntent(text);
  };

  const handleTryAgain = () => {
    clearRecommendation();
    setIntentValue("");
  };

  const hasResultPanels = Boolean(
    interpreting || clarification || providerUnavailable || recommendation,
  );

  // Results appear below the hero: bring them into view.
  useEffect(() => {
    if (!hasResultPanels) return;
    resultsRef.current?.scrollIntoView?.({ block: "start" });
  }, [hasResultPanels]);

  return (
    <>
      <HomeHeroSection>
        <div id="discovery" className="scroll-mt-[5.5rem]">
          <h2 id="discovery-heading" className="home-search-label mb-3 text-white">
            {t("discovery.sectionHeading")}
          </h2>
          <IntentField
            value={intentValue}
            onChange={setIntentValue}
            onSubmit={handleIntentSubmit}
            interpreting={interpreting}
            layout="discovery"
          />
          <ul
            aria-label={t("discovery.suggestionsLabel")}
            className="mt-4 flex list-none flex-wrap gap-2 p-0"
          >
            {SUGGESTION_KEYS.map((key) => {
              const text = t(`discovery.suggestions.${key}`);
              return (
                <li key={key}>
                  <button
                    type="button"
                    className="home-suggestion"
                    onClick={() => handleSuggestion(text)}
                  >
                    {text}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="type-body mt-5 text-white/90">
            {t("discovery.guidedPrompt")}{" "}
            <button
              type="button"
              className="home-guided-link"
              onClick={() => {
                clearRecommendation();
                setGuidedOpen(true);
              }}
            >
              {t("discovery.useGuidedFinder")}
            </button>
          </p>
        </div>
      </HomeHeroSection>

      {hasResultPanels ? (
        <Section variant="paper">
          <div
            ref={resultsRef}
            className="layout-page home-discovery-results scroll-mt-14 px-4 py-10 sm:px-8 sm:py-14"
            aria-live="polite"
          >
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
        </Section>
      ) : null}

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
