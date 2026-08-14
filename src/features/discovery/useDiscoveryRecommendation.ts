import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  ClarificationQuestionId,
  InterpretationResult,
} from "../../../content/schemas/interpretation";
import type {
  PathwayRecommendation,
  SupportedLocale,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  pathwayMatcher,
  mergeUserContext,
  saveUserContext,
  type GuidedAnswers,
  resolveGuidedAnswers,
} from "@/domain/navigation";
import { normalizeInterpretation } from "@/domain/navigation/normalize-interpretation";
import { mergeClarificationAnswer } from "@/domain/navigation/merge-clarification-answer";
import { getInterpretationSummaryKey } from "@/domain/navigation/get-interpretation-summary-key";
import {
  getClarificationPrompt,
  type ClarificationPrompt,
} from "@/domain/navigation/clarification-prompt";
import { productionIntentInterpreter as intentInterpreter } from "@/integrations/ai-providers/production-intent-interpreter";
import { NATURAL_LANGUAGE_INPUT_MAX_LENGTH } from "../../../content/schemas/interpretation";

function applyInterpretation(
  result: InterpretationResult,
  locale: SupportedLocale,
): {
  recommendation: PathwayRecommendation | null;
  interpretationSummary: string | null;
  clarification: ClarificationPrompt | null;
  pendingInterpretation: InterpretationResult | null;
  providerUnavailable: boolean;
} {
  if (result.providerUnavailable) {
    return {
      recommendation: null,
      interpretationSummary: null,
      clarification: null,
      pendingInterpretation: null,
      providerUnavailable: true,
    };
  }

  if (result.nonCardano) {
    return {
      recommendation: pathwayMatcher.recommend({ locale, matchedIntent: null }),
      interpretationSummary: null,
      clarification: null,
      pendingInterpretation: null,
      providerUnavailable: false,
    };
  }

  if (result.needsClarification) {
    return {
      recommendation: null,
      interpretationSummary: null,
      clarification: getClarificationPrompt(
        result.needsClarification.questionId,
        locale,
      ),
      pendingInterpretation: result,
      providerUnavailable: false,
    };
  }

  const { matchedIntent, userContext } = normalizeInterpretation(result);
  const mergedContext = mergeUserContext(userContext);
  saveUserContext(mergedContext);
  const recommendation = pathwayMatcher.recommend({
    locale,
    matchedIntent,
    userContext: mergedContext,
  });
  const summaryKey = getInterpretationSummaryKey(result);

  return {
    recommendation,
    interpretationSummary: summaryKey,
    clarification: null,
    pendingInterpretation: null,
    providerUnavailable: false,
  };
}

export function useDiscoveryRecommendation() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as SupportedLocale;

  const [recommendation, setRecommendation] = useState<PathwayRecommendation | null>(
    null,
  );
  const [interpretationSummaryKey, setInterpretationSummaryKey] = useState<
    string | null
  >(null);
  const [interpreting, setInterpreting] = useState(false);
  const [clarification, setClarification] = useState<ClarificationPrompt | null>(null);
  const [pendingInterpretation, setPendingInterpretation] =
    useState<InterpretationResult | null>(null);
  const [providerUnavailable, setProviderUnavailable] = useState(false);

  const copy = useMemo(
    () =>
      contentRepository.getRecommendationCopy(locale) ?? {
        reasons: {},
        fallbackHint: "",
      },
    [locale],
  );
  const ecosystemCopy = useMemo(
    () => contentRepository.getEcosystemOutcomeCopy(locale),
    [locale],
  );

  const interpretationSummary = useMemo(() => {
    if (!interpretationSummaryKey) return "";
    return t(interpretationSummaryKey);
  }, [interpretationSummaryKey, t]);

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

  const clearRecommendation = useCallback(() => {
    setRecommendation(null);
    setInterpretationSummaryKey(null);
    setClarification(null);
    setPendingInterpretation(null);
    setProviderUnavailable(false);
  }, []);

  const submitInterpretationResult = useCallback(
    (result: InterpretationResult) => {
      const outcome = applyInterpretation(result, locale);
      setRecommendation(outcome.recommendation);
      setInterpretationSummaryKey(outcome.interpretationSummary);
      setClarification(outcome.clarification);
      setPendingInterpretation(outcome.pendingInterpretation);
      setProviderUnavailable(outcome.providerUnavailable);
      return outcome.recommendation;
    },
    [locale],
  );

  const submitIntent = useCallback(
    async (input: string) => {
      const trimmed = input.trim().slice(0, NATURAL_LANGUAGE_INPUT_MAX_LENGTH);
      if (!trimmed) return null;

      setInterpreting(true);
      setClarification(null);
      setPendingInterpretation(null);
      setProviderUnavailable(false);

      try {
        const result = await intentInterpreter.interpret(trimmed, locale);
        return submitInterpretationResult(result);
      } finally {
        setInterpreting(false);
      }
    },
    [locale, submitInterpretationResult],
  );

  const submitClarification = useCallback(
    (questionId: ClarificationQuestionId, answer: string) => {
      if (!pendingInterpretation) return null;
      const merged = mergeClarificationAnswer(
        pendingInterpretation,
        questionId,
        answer,
      );
      return submitInterpretationResult(merged);
    },
    [pendingInterpretation, submitInterpretationResult],
  );

  const submitGuided = useCallback(
    (answers: GuidedAnswers) => {
      const { matchedIntent, userContext } = resolveGuidedAnswers(answers);
      const mergedContext = mergeUserContext(userContext);
      saveUserContext(mergedContext);
      const rec = pathwayMatcher.recommend({
        locale,
        matchedIntent,
        userContext: mergedContext,
      });
      setRecommendation(rec);
      setInterpretationSummaryKey(null);
      setClarification(null);
      setPendingInterpretation(null);
      setProviderUnavailable(false);
      return rec;
    },
    [locale],
  );

  const pathwayForRecommendation = useMemo(() => {
    if (!recommendation?.pathwayId) return null;
    return contentRepository.getPathwayById(recommendation.pathwayId, locale) ?? null;
  }, [recommendation, locale]);

  const fallbackPathway = useMemo(() => {
    if (!recommendation?.fallbackPathwayId) return null;
    return (
      contentRepository.getPathwayById(recommendation.fallbackPathwayId, locale) ?? null
    );
  }, [recommendation, locale]);

  const ecosystemResources = useMemo(() => {
    if (!recommendation?.ecosystemResourceIds.length) return [];
    return contentRepository.getResourcesByIds(
      recommendation.ecosystemResourceIds,
      locale,
    );
  }, [recommendation, locale]);

  return {
    recommendation,
    reasonText,
    fallbackHint: copy.fallbackHint,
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
  };
}
