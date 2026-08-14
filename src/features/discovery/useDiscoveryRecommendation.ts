import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  ClarificationQuestionId,
  InterpretationResult,
} from "../../../content/schemas/interpretation";
import type {
  PathwayRecommendation,
  SupportedLocale,
  UserContext,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  pathwayMatcher,
  mergeGuidedUserContext,
  mergeUserContext,
  saveUserContext,
  type GuidedAnswers,
  resolveGuidedAnswers,
} from "@/domain/navigation";
import { normalizeInterpretation } from "@/domain/navigation/normalize-interpretation";
import { mergeClarificationAnswer } from "@/domain/navigation/merge-clarification-answer";
import { getInterpretationSummaryKey } from "@/domain/navigation/get-interpretation-summary-key";
import { getRecommendationExplanationKey } from "@/domain/navigation/get-recommendation-explanation-key";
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
  userContext: UserContext | null;
  interpretationSummary: string | null;
  clarification: ClarificationPrompt | null;
  pendingInterpretation: InterpretationResult | null;
  providerUnavailable: boolean;
} {
  if (result.providerUnavailable) {
    return {
      recommendation: null,
      userContext: null,
      interpretationSummary: null,
      clarification: null,
      pendingInterpretation: null,
      providerUnavailable: true,
    };
  }

  if (result.nonCardano) {
    return {
      recommendation: pathwayMatcher.recommend({ locale, matchedIntent: null }),
      userContext: null,
      interpretationSummary: null,
      clarification: null,
      pendingInterpretation: null,
      providerUnavailable: false,
    };
  }

  if (result.needsClarification) {
    return {
      recommendation: null,
      userContext: null,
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
    userContext: mergedContext,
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
  const [userContext, setUserContext] = useState<UserContext | null>(null);
  const [interpretationSummaryKey, setInterpretationSummaryKey] = useState<
    string | null
  >(null);
  const [interpreting, setInterpreting] = useState(false);
  const [clarification, setClarification] = useState<ClarificationPrompt | null>(null);
  const [pendingInterpretation, setPendingInterpretation] =
    useState<InterpretationResult | null>(null);
  const [providerUnavailable, setProviderUnavailable] = useState(false);

  const interpretationSummary = useMemo(() => {
    if (!interpretationSummaryKey) return "";
    return t(interpretationSummaryKey);
  }, [interpretationSummaryKey, t]);

  const explanationText = useMemo(() => {
    if (!recommendation) return "";
    const key = getRecommendationExplanationKey(
      recommendation,
      userContext ?? undefined,
    );
    return key ? t(key) : "";
  }, [recommendation, userContext, t]);

  const clearRecommendation = useCallback(() => {
    setRecommendation(null);
    setUserContext(null);
    setInterpretationSummaryKey(null);
    setClarification(null);
    setPendingInterpretation(null);
    setProviderUnavailable(false);
  }, []);

  const submitInterpretationResult = useCallback(
    (result: InterpretationResult) => {
      const outcome = applyInterpretation(result, locale);
      setRecommendation(outcome.recommendation);
      setUserContext(outcome.userContext);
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
      const { matchedIntent, userContext: guidedContext } =
        resolveGuidedAnswers(answers);
      const mergedContext = mergeGuidedUserContext(guidedContext);
      saveUserContext(mergedContext);
      const rec = pathwayMatcher.recommend({
        locale,
        matchedIntent,
        userContext: mergedContext,
      });
      setRecommendation(rec);
      setUserContext(mergedContext);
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

  const alternativePathways = useMemo(() => {
    if (!recommendation?.alternativePathwayIds?.length) return [];
    return recommendation.alternativePathwayIds
      .map((id) => contentRepository.getPathwayById(id, locale))
      .filter((pathway): pathway is NonNullable<typeof pathway> => Boolean(pathway));
  }, [recommendation, locale]);

  const closestPathway = useMemo(() => {
    const closestId =
      recommendation?.closestPathwayId ?? recommendation?.fallbackPathwayId;
    if (!closestId || closestId === recommendation?.pathwayId) return null;
    return contentRepository.getPathwayById(closestId, locale) ?? null;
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
  };
}
