import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { resolveDirectionIdForInterpretation } from "./normalize-interpretation";

/**
 * Catalog-driven rules: if routing materially depends on a missing field, ask one guided-finder question.
 */
export function detectClarificationNeeded(result: InterpretationResult): InterpretationResult {
  if (result.nonCardano || result.ambiguous || result.needsClarification) {
    return result;
  }

  const directionId = resolveDirectionIdForInterpretation(result);
  const intentId = result.intentId;

  if (!intentId && !directionId) {
    return {
      ...result,
      confidence: "low",
      needsClarification: { questionId: "achievement" },
    };
  }

  if (
    (intentId === "build" || directionId === "build") &&
    !result.devExperience &&
    !result.specializationTrack
  ) {
    return {
      ...result,
      needsClarification: { questionId: "devExperience" },
    };
  }

  if (intentId === "staking" && !result.familiarity) {
    return {
      ...result,
      needsClarification: { questionId: "familiarity" },
    };
  }

  if (
    (intentId === "contribute" || directionId === "contribute") &&
    !result.roleId
  ) {
    return {
      ...result,
      needsClarification: { questionId: "contributeRole" },
    };
  }

  return result;
}
