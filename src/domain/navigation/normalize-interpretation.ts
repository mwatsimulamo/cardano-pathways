import type { InterpretationResult } from "../../../content/schemas/interpretation";
import type { MatchedIntent, UserContext } from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";

export interface NormalizedInterpretation {
  matchedIntent: MatchedIntent | null;
  userContext: UserContext;
}

export function resolveDirectionIdForInterpretation(
  result: Pick<InterpretationResult, "intentId" | "directionId">,
): string | null {
  if (result.directionId) return result.directionId;
  if (result.intentId) {
    return contentRepository.resolveDirectionIdForIntent(result.intentId) ?? null;
  }
  return null;
}

export function normalizeInterpretation(
  result: InterpretationResult,
): NormalizedInterpretation {
  const intentId = result.intentId;
  const directionId = resolveDirectionIdForInterpretation(result) ?? undefined;

  const matchedIntent: MatchedIntent | null = intentId
    ? { intentId, confidence: result.confidence }
    : null;

  const userContext: UserContext = {
    familiarity: result.familiarity,
    achievementIntentId: intentId,
    devExperience: result.devExperience,
    directionId,
    roleId: result.roleId,
    specializationTrack: result.specializationTrack,
  };

  return { matchedIntent, userContext };
}
