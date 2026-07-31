import type {
  MatchedIntent,
  PathwayRecommendation,
  SupportedLocale,
  UserContext,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";

export interface RecommendInput {
  locale: SupportedLocale;
  matchedIntent: MatchedIntent | null;
  userContext?: UserContext;
}

function emptyRecommendation(
  partial: Partial<PathwayRecommendation> & Pick<PathwayRecommendation, "status" | "reasonKey">,
): PathwayRecommendation {
  return {
    matchedIntentId: null,
    matchLevel: "none",
    pathwayId: null,
    directionId: null,
    roleId: null,
    ecosystemResourceIds: [],
    ...partial,
  };
}

export class PathwayMatcher {
  recommend({ locale, matchedIntent, userContext }: RecommendInput): PathwayRecommendation {
    const foundationId = contentRepository.getFoundationPathwayId();
    const completedFoundation = userContext?.completedFoundation ?? false;
    const intentId = matchedIntent?.intentId ?? userContext?.achievementIntentId ?? null;
    const roleId = userContext?.roleId ?? null;
    const devExperience = userContext?.devExperience;
    const matchLevel = matchedIntent?.confidence ?? "medium";

    let directionId = userContext?.directionId ?? null;
    if (!directionId && intentId) {
      directionId = contentRepository.resolveDirectionIdForIntent(intentId);
    }

    const baseContext = {
      matchedIntentId: intentId,
      matchLevel,
      directionId,
      roleId,
    };

    const publishedIds = new Set(contentRepository.getPublishedPathwayIds());

    if (!completedFoundation && intentId) {
      const intentMapping = contentRepository
        .getIntentPathwayMap()
        .find((entry) => entry.intentId === intentId);
      const directPathwayId = intentMapping?.pathwayIds.find((id) => publishedIds.has(id));
      if (directPathwayId) {
        const pathway = contentRepository.getPathwayById(directPathwayId, locale);
        return emptyRecommendation({
          ...baseContext,
          pathwayId: directPathwayId,
          reasonKey: "direction_pathway_available",
          status: "available",
          entryStepId: pathway?.entryPoints[0]?.stepId,
        });
      }

      const mappedDirection = contentRepository.resolveDirectionIdForIntent(intentId);

      if (mappedDirection) {
        directionId = mappedDirection;
      } else if (
        intentMapping?.fallbackPathwayId &&
        publishedIds.has(intentMapping.fallbackPathwayId)
      ) {
        const reasonKeys = contentRepository.getGuidedFinderDefinition().reasonKeys;
        return emptyRecommendation({
          ...baseContext,
          pathwayId: null,
          fallbackPathwayId: intentMapping.fallbackPathwayId,
          reasonKey: reasonKeys[intentId]?.default ?? "direction_pending",
          status: "intent_only",
        });
      } else {
        const reasonKeys = contentRepository.getGuidedFinderDefinition().reasonKeys;
        return emptyRecommendation({
          ...baseContext,
          pathwayId: null,
          reasonKey: reasonKeys[intentId]?.default ?? "direction_pending",
          status: "direction_pending",
        });
      }
    }

    if (directionId) {
      const directionPathwayIds = contentRepository.resolveDirectionPathwayIds(
        directionId,
        roleId ?? undefined,
      );
      const directionPathwayId = directionPathwayIds.find(
        (id) => publishedIds.has(id) && !(completedFoundation && id === foundationId),
      );
      if (directionPathwayId) {
        const pathway = contentRepository.getPathwayById(directionPathwayId, locale);
        return emptyRecommendation({
          ...baseContext,
          directionId,
          pathwayId: directionPathwayId,
          reasonKey: "direction_pathway_available",
          status: "available",
          entryStepId: pathway?.entryPoints[0]?.stepId,
        });
      }

      const ecosystemResourceIds = contentRepository.resolveDirectionResourceIds(
        directionId,
        roleId ?? undefined,
        devExperience,
      );
      if (ecosystemResourceIds.length > 0) {
        const reasonKey = `direction_route_${directionId}`;
        return emptyRecommendation({
          ...baseContext,
          directionId,
          pathwayId: null,
          reasonKey,
          status: "direction_route",
          ecosystemResourceIds,
        });
      }

      return emptyRecommendation({
        ...baseContext,
        directionId,
        pathwayId: null,
        reasonKey: "direction_pending",
        status: "direction_pending",
      });
    }

    if (!intentId) {
      return emptyRecommendation({
        ...baseContext,
        reasonKey: "unknown",
        status: "unknown",
      });
    }

    const reasonKeys = contentRepository.getGuidedFinderDefinition().reasonKeys;
    const intentReason = reasonKeys[intentId];
    let reasonKey = intentReason?.default ?? "direction_pending";
    if (intentId === "understand" && userContext?.familiarity === "new" && intentReason?.new) {
      reasonKey = intentReason.new;
    }

    return emptyRecommendation({
      ...baseContext,
      reasonKey,
      status: "direction_pending",
    });
  }
}

export const pathwayMatcher = new PathwayMatcher();
