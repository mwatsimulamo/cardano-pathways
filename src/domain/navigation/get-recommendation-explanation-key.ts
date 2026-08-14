import type {
  PathwayRecommendation,
  RecommendationMatchState,
  UserContext,
} from "../../../content/schemas/content";

function getStrongMatchPathwayExplanationKey(
  pathwayId: string,
  userContext?: UserContext,
): string | null {
  switch (pathwayId) {
    case "stake-ada":
      return "discovery.recommendation.explanation.stakePathway";
    case "get-started-with-ada":
      if (
        userContext?.achievementIntentId === "staking" ||
        userContext?.specializationTrack === "stake"
      ) {
        return "discovery.recommendation.explanation.stakePathway";
      }
      return null;
    case "start-building-on-cardano":
      if (userContext?.devExperience === "web2") {
        return "discovery.recommendation.explanation.buildWeb2Pathway";
      }
      return "discovery.recommendation.explanation.buildPathway";
    case "smart-contract-development":
      return "discovery.recommendation.explanation.smartContractsPathway";
    case "delegate-governance-power":
    case "get-started-with-cardano-governance":
      return "discovery.recommendation.explanation.governPathway";
    case "create-content-for-cardano":
      return "discovery.recommendation.explanation.contentPathway";
    case "contribute-to-cardano-open-source":
      return "discovery.recommendation.explanation.strongMatch";
    case "explore-cardano":
      return "discovery.recommendation.explanation.learnPathway";
    default:
      return null;
  }
}

export function getRecommendationExplanationKey(
  recommendation: PathwayRecommendation,
  userContext?: UserContext,
): string | null {
  const { matchState, pathwayId, closestPathwayId, directionId } = recommendation;
  const intentId = recommendation.matchedIntentId ?? userContext?.achievementIntentId;

  if (matchState === "strong_match" && pathwayId) {
    const pathwayExplanation = getStrongMatchPathwayExplanationKey(
      pathwayId,
      userContext,
    );
    if (pathwayExplanation) return pathwayExplanation;

    if (
      userContext?.devExperience === "web2" &&
      (intentId === "build" || directionId === "build")
    ) {
      return "discovery.recommendation.explanation.buildWeb2Pathway";
    }
    if (
      userContext?.devExperience === "cardano" &&
      userContext.specializationTrack === "smart-contracts"
    ) {
      return "discovery.recommendation.explanation.smartContractsPathway";
    }
    if (intentId === "staking" || userContext?.specializationTrack === "stake") {
      return "discovery.recommendation.explanation.stakePathway";
    }
    if (intentId === "governance" || directionId === "govern") {
      return "discovery.recommendation.explanation.governPathway";
    }
    if (userContext?.roleId === "content-creator" || directionId === "create") {
      return "discovery.recommendation.explanation.contentPathway";
    }
    if (intentId === "understand" || directionId === "learn") {
      return "discovery.recommendation.explanation.learnPathway";
    }
    if (intentId === "build" || directionId === "build") {
      return "discovery.recommendation.explanation.buildPathway";
    }
    return "discovery.recommendation.explanation.strongMatch";
  }

  if (matchState === "closest_available") {
    if (intentId === "infrastructure" || directionId === "run") {
      return closestPathwayId
        ? "discovery.recommendation.explanation.infrastructureClosest"
        : "discovery.recommendation.explanation.infrastructurePending";
    }
    return "discovery.recommendation.explanation.closestAvailable";
  }

  if (matchState === "no_direct_pathway") {
    if (intentId === "infrastructure" || directionId === "run") {
      return "discovery.recommendation.explanation.noDirectInfrastructure";
    }
    return "discovery.recommendation.explanation.noDirectPathway";
  }

  return null;
}

export function getRecommendationMatchLabelKey(
  matchState: RecommendationMatchState,
): string {
  switch (matchState) {
    case "strong_match":
      return "discovery.recommendation.matchStrong";
    case "closest_available":
      return "discovery.recommendation.matchClosest";
    case "no_direct_pathway":
      return "discovery.recommendation.matchNoDirect";
    default:
      return "discovery.recommendation.matchUnknown";
  }
}

export function getRecommendationPanelTitleKey(
  matchState: RecommendationMatchState,
): string {
  switch (matchState) {
    case "strong_match":
      return "discovery.recommendation.titleRecommended";
    case "closest_available":
      return "discovery.recommendation.titleClosest";
    case "no_direct_pathway":
      return "discovery.recommendation.titleNoDirect";
    default:
      return "discovery.panelUnknownTitle";
  }
}
