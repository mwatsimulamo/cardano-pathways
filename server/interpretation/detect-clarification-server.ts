import type { InterpretationResult } from "../../content/schemas/interpretation.js";

const INTENT_TO_DIRECTION: Partial<
  Record<
    NonNullable<InterpretationResult["intentId"]>,
    InterpretationResult["directionId"]
  >
> = {
  understand: "learn",
  wallets: "use",
  staking: "use",
  build: "build",
  governance: "govern",
  infrastructure: "run",
  contribute: "contribute",
};

function resolveDirectionId(
  result: Pick<InterpretationResult, "intentId" | "directionId">,
): string | null {
  if (result.directionId) return result.directionId;
  if (result.intentId) return INTENT_TO_DIRECTION[result.intentId] ?? null;
  return null;
}

export function detectClarificationNeeded(
  result: InterpretationResult,
): InterpretationResult {
  if (result.nonCardano || result.ambiguous || result.needsClarification) {
    return result;
  }

  const directionId = resolveDirectionId(result);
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

  if ((intentId === "contribute" || directionId === "contribute") && !result.roleId) {
    return {
      ...result,
      needsClarification: { questionId: "contributeRole" },
    };
  }

  return result;
}
