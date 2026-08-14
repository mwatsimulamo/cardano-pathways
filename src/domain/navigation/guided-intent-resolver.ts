import type { MatchedIntent, UserContext } from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";

export interface GuidedAnswers {
  familiarity?: UserContext["familiarity"];
  achievement?: string;
  devExperience?: UserContext["devExperience"];
  contributeRole?: string;
}

export function resolveGuidedAnswers(answers: GuidedAnswers): {
  matchedIntent: MatchedIntent;
  userContext: UserContext;
} {
  const achievementIntentId = answers.achievement ?? "unsure";
  const roleId =
    answers.contributeRole != null
      ? contentRepository.resolveRoleIdFromContributeOption(answers.contributeRole)
      : undefined;

  const userContext: UserContext = {
    familiarity: answers.familiarity,
    achievementIntentId,
    devExperience: answers.devExperience,
    roleId,
    directionId:
      contentRepository.resolveDirectionIdForIntent(achievementIntentId) ?? undefined,
  };

  const matchedIntent: MatchedIntent = {
    intentId: achievementIntentId,
    confidence: answers.familiarity === "new" ? "high" : "medium",
  };

  return { matchedIntent, userContext };
}

export function resolveContextualStepForAchievement(achievement: string | undefined) {
  if (!achievement) return undefined;
  const steps = contentRepository.getGuidedFinderDefinition().steps;
  return steps.find(
    (step) =>
      step.id === "contextual" &&
      "when" in step &&
      step.when.achievement === achievement,
  );
}
