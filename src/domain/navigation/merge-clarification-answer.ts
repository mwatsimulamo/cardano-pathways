import type {
  ClarificationQuestionId,
  InterpretationResult,
} from "../../../content/schemas/interpretation";
import type { UserContext } from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import { detectClarificationNeeded } from "./detect-clarification";

export function mergeClarificationAnswer(
  partial: InterpretationResult,
  questionId: ClarificationQuestionId,
  answer: string,
): InterpretationResult {
  const merged: InterpretationResult = {
    ...partial,
    needsClarification: undefined,
    confidence: partial.confidence === "low" ? "medium" : partial.confidence,
  };

  switch (questionId) {
    case "familiarity":
      merged.familiarity = answer as UserContext["familiarity"];
      break;
    case "achievement":
      merged.intentId = answer as InterpretationResult["intentId"];
      if (!merged.directionId) {
        const directionId = contentRepository.resolveDirectionIdForIntent(answer);
        if (directionId)
          merged.directionId = directionId as InterpretationResult["directionId"];
      }
      break;
    case "devExperience":
      merged.devExperience = answer as UserContext["devExperience"];
      break;
    case "contributeRole": {
      const roleId = contentRepository.resolveRoleIdFromContributeOption(answer);
      if (roleId) merged.roleId = roleId as InterpretationResult["roleId"];
      if (!merged.intentId) merged.intentId = "contribute";
      if (!merged.directionId) merged.directionId = "contribute";
      break;
    }
  }

  return detectClarificationNeeded(merged);
}
