import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PathwayRecommendation, SupportedLocale } from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  intentMatcher,
  pathwayMatcher,
  resolveGuidedAnswers,
  type GuidedAnswers,
} from "@/domain/navigation";

export function useDiscoveryRecommendation() {
  const { i18n } = useTranslation();
  const locale = i18n.language as SupportedLocale;

  const [recommendation, setRecommendation] = useState<PathwayRecommendation | null>(null);

  const copy = useMemo(
    () => contentRepository.getRecommendationCopy(locale) ?? { reasons: {}, fallbackHint: "" },
    [locale],
  );
  const ecosystemCopy = useMemo(
    () => contentRepository.getEcosystemOutcomeCopy(locale),
    [locale],
  );

  const reasonText = useMemo(() => {
    if (!recommendation) return "";
    if (recommendation.status === "unknown") return "";
    if (
      recommendation.status === "direction_route" ||
      recommendation.status === "direction_pending" ||
      recommendation.reasonKey.startsWith("direction_")
    ) {
      return (
        ecosystemCopy?.reasons[recommendation.reasonKey] ??
        ecosystemCopy?.reasons.direction_pending ??
        ""
      );
    }
    return copy.reasons[recommendation.reasonKey] ?? "";
  }, [recommendation, copy, ecosystemCopy]);

  const submitIntent = useCallback(
    (input: string) => {
      const matched = intentMatcher.matchIntent(input, locale);
      const rec = pathwayMatcher.recommend({ locale, matchedIntent: matched });
      setRecommendation(rec);
      return rec;
    },
    [locale],
  );

  const submitGuided = useCallback(
    (answers: GuidedAnswers) => {
      const { matchedIntent, userContext } = resolveGuidedAnswers(answers);
      const rec = pathwayMatcher.recommend({ locale, matchedIntent, userContext });
      setRecommendation(rec);
      return rec;
    },
    [locale],
  );

  const clearRecommendation = useCallback(() => {
    setRecommendation(null);
  }, []);

  const pathwayForRecommendation = useMemo(() => {
    if (!recommendation?.pathwayId) return null;
    return contentRepository.getPathwayById(recommendation.pathwayId, locale) ?? null;
  }, [recommendation, locale]);

  const fallbackPathway = useMemo(() => {
    if (!recommendation?.fallbackPathwayId) return null;
    return contentRepository.getPathwayById(recommendation.fallbackPathwayId, locale) ?? null;
  }, [recommendation, locale]);

  const ecosystemResources = useMemo(() => {
    if (!recommendation?.ecosystemResourceIds.length) return [];
    return contentRepository.getResourcesByIds(recommendation.ecosystemResourceIds, locale);
  }, [recommendation, locale]);

  return {
    recommendation,
    reasonText,
    fallbackHint: copy.fallbackHint,
    submitIntent,
    submitGuided,
    clearRecommendation,
    pathwayForRecommendation,
    fallbackPathway,
    ecosystemResources,
    locale,
  };
}
