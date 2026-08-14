import type {
  MatchedIntent,
  PathwayRecommendation,
  SupportedLocale,
  UserContext,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  pickFirstMatchingPathway,
  type PathwayResolutionContext,
} from "./resolve-pathway-for-context";

export interface RecommendInput {
  locale: SupportedLocale;
  matchedIntent: MatchedIntent | null;
  userContext?: UserContext;
}

function emptyRecommendation(
  partial: Partial<PathwayRecommendation> &
    Pick<PathwayRecommendation, "status" | "reasonKey">,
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

function canRecommendPathway(
  pathwayId: string,
  userContext: UserContext | undefined,
  foundationId?: string,
): boolean {
  if (pathwayId === foundationId) return true;
  if (userContext?.completedFoundation === true) return true;
  const familiarity = userContext?.familiarity;
  if (
    familiarity === "basic" ||
    familiarity === "user" ||
    familiarity === "contributor"
  ) {
    return true;
  }
  return false;
}

function uniqueOrdered(ids: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(id);
  }
  return result;
}

function specializationTrackPathwayId(track: string): string | null {
  const mapping: Record<string, string> = {
    stake: "stake-ada",
    "smart-contracts": "smart-contract-development",
    "open-source": "contribute-to-cardano-open-source",
    delegate: "delegate-governance-power",
    content: "create-content-for-cardano",
    dapp: "start-building-on-cardano",
  };
  return mapping[track] ?? null;
}

function buildCandidatePathwayIds(input: {
  intentId: string | null;
  directionId: string | null;
  roleId: string | null;
  userContext?: UserContext;
  publishedIds: Set<string>;
}): string[] {
  const { intentId, directionId, roleId, userContext, publishedIds } = input;
  const candidates: string[] = [];

  if (userContext?.specializationTrack) {
    const trackPathway = specializationTrackPathwayId(userContext.specializationTrack);
    if (trackPathway) candidates.push(trackPathway);
  }

  if (userContext?.devExperience === "cardano") {
    candidates.push("smart-contract-development");
  }

  if (intentId) {
    const intentMapping = contentRepository
      .getIntentPathwayMap()
      .find((entry) => entry.intentId === intentId);
    if (intentMapping) candidates.push(...intentMapping.pathwayIds);
  }

  if (directionId) {
    candidates.push(
      ...contentRepository.resolveDirectionPathwayIds(directionId, roleId ?? undefined),
    );
  }

  return uniqueOrdered(candidates.filter((id) => publishedIds.has(id)));
}

function buildResolutionContext(
  intentId: string | null,
  directionId: string | null,
  userContext?: UserContext,
): PathwayResolutionContext {
  return {
    userContext,
    intentId,
    directionId,
  };
}

function resolvePrerequisiteGuidance(
  pathwayId: string,
  userContext?: UserContext,
): string[] {
  const prerequisites = contentRepository.getPathwayPrerequisites(pathwayId);
  if (!prerequisites.length) return [];

  const experienced =
    userContext?.completedFoundation === true ||
    userContext?.familiarity === "user" ||
    userContext?.familiarity === "contributor" ||
    userContext?.devExperience === "cardano";

  if (experienced) return prerequisites;
  return prerequisites;
}

function resolvePathwayRecommendation(
  pathwayId: string,
  locale: SupportedLocale,
  userContext: UserContext | undefined,
  baseContext: Partial<PathwayRecommendation>,
): PathwayRecommendation {
  const entryStepId = contentRepository.resolveEntryStepId(pathwayId, userContext);
  const pathway = contentRepository.getPathwayById(pathwayId, locale);
  return emptyRecommendation({
    ...baseContext,
    pathwayId,
    reasonKey: "direction_pathway_available",
    status: "available",
    entryStepId: entryStepId ?? pathway?.entryPoints[0]?.stepId,
    recommendedPrerequisiteIds: resolvePrerequisiteGuidance(pathwayId, userContext),
  });
}

function pickPathwayFromCandidates(
  candidateIds: string[],
  ctx: PathwayResolutionContext,
  userContext: UserContext | undefined,
  foundationId?: string,
): string | null {
  const rulesByPathwayId = new Map(
    contentRepository.getPathwayEntryRules().map((rule) => [rule.pathwayId, rule]),
  );

  for (const pathwayId of candidateIds) {
    const rule = rulesByPathwayId.get(pathwayId);
    if (rule && !pickFirstMatchingPathway([pathwayId], rulesByPathwayId, ctx)) {
      continue;
    }
    if (!canRecommendPathway(pathwayId, userContext, foundationId)) continue;
    return pathwayId;
  }

  return null;
}

export class PathwayMatcher {
  recommend({
    locale,
    matchedIntent,
    userContext,
  }: RecommendInput): PathwayRecommendation {
    const foundationId = contentRepository.getFoundationPathwayId();
    const completedFoundation = userContext?.completedFoundation ?? false;
    const intentId =
      matchedIntent?.intentId ?? userContext?.achievementIntentId ?? null;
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
    const resolutionCtx = buildResolutionContext(intentId, directionId, userContext);

    if (!completedFoundation && intentId) {
      const candidateIds = buildCandidatePathwayIds({
        intentId,
        directionId,
        roleId,
        userContext,
        publishedIds,
      });
      const directPathwayId = pickPathwayFromCandidates(
        candidateIds,
        resolutionCtx,
        userContext,
        foundationId,
      );
      if (directPathwayId) {
        return resolvePathwayRecommendation(
          directPathwayId,
          locale,
          userContext,
          baseContext,
        );
      }

      const mappedDirection = contentRepository.resolveDirectionIdForIntent(intentId);

      if (mappedDirection) {
        directionId = mappedDirection;
      } else {
        const intentMapping = contentRepository
          .getIntentPathwayMap()
          .find((entry) => entry.intentId === intentId);
        if (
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
        }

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
      const candidateIds = buildCandidatePathwayIds({
        intentId,
        directionId,
        roleId,
        userContext,
        publishedIds,
      });
      const directionPathwayId = pickPathwayFromCandidates(
        candidateIds.filter((id) => !(completedFoundation && id === foundationId)),
        buildResolutionContext(intentId, directionId, userContext),
        userContext,
        foundationId,
      );
      if (directionPathwayId) {
        return resolvePathwayRecommendation(directionPathwayId, locale, userContext, {
          ...baseContext,
          directionId,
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

    if (intentId && completedFoundation) {
      const candidateIds = buildCandidatePathwayIds({
        intentId,
        directionId,
        roleId,
        userContext,
        publishedIds,
      });
      const directPathwayId = pickPathwayFromCandidates(
        candidateIds,
        resolutionCtx,
        userContext,
        foundationId,
      );
      if (directPathwayId) {
        return resolvePathwayRecommendation(
          directPathwayId,
          locale,
          userContext,
          baseContext,
        );
      }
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
    if (
      intentId === "understand" &&
      userContext?.familiarity === "new" &&
      intentReason?.new
    ) {
      reasonKey = intentReason.new;
    }

    if (
      intentId !== "understand" &&
      intentMappingHasPathway(intentId, publishedIds) &&
      !completedFoundation
    ) {
      const intentMapping = contentRepository
        .getIntentPathwayMap()
        .find((entry) => entry.intentId === intentId);
      if (
        intentMapping?.fallbackPathwayId &&
        publishedIds.has(intentMapping.fallbackPathwayId)
      ) {
        return emptyRecommendation({
          ...baseContext,
          pathwayId: null,
          fallbackPathwayId: intentMapping.fallbackPathwayId,
          reasonKey,
          status: "intent_only",
        });
      }
    }

    return emptyRecommendation({
      ...baseContext,
      reasonKey,
      status: "direction_pending",
    });
  }
}

function intentMappingHasPathway(intentId: string, publishedIds: Set<string>): boolean {
  const mapping = contentRepository
    .getIntentPathwayMap()
    .find((entry) => entry.intentId === intentId);
  return mapping?.pathwayIds.some((id) => publishedIds.has(id)) ?? false;
}

export const pathwayMatcher = new PathwayMatcher();
