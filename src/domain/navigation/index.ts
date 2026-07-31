export { IntentMatcher, intentMatcher, normalizeIntentInput } from "./intent-matcher";
export { PathwayMatcher, pathwayMatcher, type RecommendInput } from "./pathway-matcher";
export {
  resolveGuidedAnswers,
  resolveContextualStepForAchievement,
  type GuidedAnswers,
} from "./guided-intent-resolver";
export type { UserContext, MatchedIntent, PathwayRecommendation } from "../../../content/schemas/content";
