import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { IntentField } from "@/shared/ui/IntentField";
import { HeroEyebrowReveal } from "@/shared/ui/HeroEyebrowReveal";
import { GuidedPathwayFinder } from "./GuidedPathwayFinder";
import { RecommendationPanel } from "./RecommendationPanel";
import { useDiscoveryRecommendation } from "./useDiscoveryRecommendation";

interface DiscoverySectionProps {
  goalsSlot: ReactNode;
}

export function DiscoverySection({ goalsSlot }: DiscoverySectionProps) {
  const { t } = useTranslation();
  const [intentValue, setIntentValue] = useState("");
  const [guidedOpen, setGuidedOpen] = useState(false);

  const {
    recommendation,
    reasonText,
    fallbackHint,
    submitIntent,
    submitGuided,
    clearRecommendation,
    pathwayForRecommendation,
    fallbackPathway,
    ecosystemResources,
    locale,
  } = useDiscoveryRecommendation();

  const handleIntentSubmit = () => {
    if (!intentValue.trim()) return;
    submitIntent(intentValue);
  };

  const handleTryAgain = () => {
    clearRecommendation();
    setIntentValue("");
  };

  return (
    <section
      id="discovery"
      aria-labelledby="discovery-heading"
      className="surface-canvas border-t border-[var(--color-border)]"
    >
      <div className="layout-page page-section px-4 sm:px-8">
        <div className="hero-eyebrow-wrap mx-auto max-w-2xl text-center">
          <HeroEyebrowReveal />
        </div>

        <h2
          id="discovery-heading"
          className="type-section-title mx-auto mt-6 max-w-2xl text-center text-[var(--color-text-primary)]"
        >
          {t("discovery.sectionTitle")}
        </h2>
        <p className="type-support mx-auto mt-3 max-w-2xl text-center text-[var(--color-text-secondary)]">
          {t("discovery.sectionHelp")}
        </p>

        <div className="intent-field-discovery mx-auto mt-8 w-full max-w-2xl">
          <IntentField
            value={intentValue}
            onChange={setIntentValue}
            onSubmit={handleIntentSubmit}
            resultSummary={
              recommendation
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

        <p className="mx-auto mt-4 max-w-2xl text-center">
          <button
            type="button"
            className="type-body font-semibold text-[var(--color-brand)] underline-offset-2 hover:underline"
            onClick={() => setGuidedOpen(true)}
          >
            {t("discovery.helpMeFindPathway")}
          </button>
        </p>

        {recommendation && (
          <div className="mx-auto max-w-2xl">
            <RecommendationPanel
              recommendation={recommendation}
              reasonText={reasonText}
              fallbackHint={fallbackHint}
              pathway={pathwayForRecommendation}
              fallbackPathway={fallbackPathway}
              ecosystemResources={ecosystemResources}
              onTryAgain={handleTryAgain}
              onOpenGuided={() => setGuidedOpen(true)}
            />
          </div>
        )}

        <div id="discovery-goals" className="mt-10 space-y-10">
          {goalsSlot}
        </div>
      </div>

      <GuidedPathwayFinder
        open={guidedOpen}
        locale={locale}
        onClose={() => setGuidedOpen(false)}
        onComplete={(answers) => {
          submitGuided(answers);
          setGuidedOpen(false);
        }}
      />
    </section>
  );
}
