import type {
  MatchedIntent,
  PathwayRecommendation,
  RecommendationMatchState,
  SupportedLocale,
  UserContext,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  pathwayEntryRuleMatches,
  pickFirstMatchingPathway,
  type PathwayResolutionContext,
} from "./resolve-pathway-for-context";
import type { PathwayEntryRule } from "./pathway-entry-types";

export interface RecommendInput {
  locale: SupportedLocale;
  matchedIntent: MatchedIntent | null;
  userContext?: UserContext;
}

function emptyRecommendation(
  partial: Partial<PathwayRecommendation> &
    Pick<PathwayRecommendation, "status" | "reasonKey" | "matchState">,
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
  ctx: PathwayResolutionContext,
  rulesByPathwayId: Map<string, PathwayEntryRule>,
  foundationId?: string,
): boolean {
  if (pathwayId === foundationId) return true;

  const rule = rulesByPathwayId.get(pathwayId);
  if (rule) {
    return pathwayEntryRuleMatches(rule, ctx);
  }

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

function pickValidPathwaysFromCandidates(
  candidateIds: string[],
  ctx: PathwayResolutionContext,
  userContext: UserContext | undefined,
  foundationId?: string,
): string[] {
  const rulesByPathwayId = new Map(
    contentRepository.getPathwayEntryRules().map((rule) => [rule.pathwayId, rule]),
  );
  const valid: string[] = [];

  for (const pathwayId of candidateIds) {
    const rule = rulesByPathwayId.get(pathwayId);
    if (rule && !pickFirstMatchingPathway([pathwayId], rulesByPathwayId, ctx)) {
      continue;
    }
    if (
      !canRecommendPathway(pathwayId, userContext, ctx, rulesByPathwayId, foundationId)
    ) {
      continue;
    }
    valid.push(pathwayId);
  }

  return valid;
}

function resolveRelatedPathwayIds(
  primaryPathwayId: string,
  alternativePathwayId: string | undefined,
  publishedIds: Set<string>,
): string[] {
  const outcome = contentRepository.getPathwayOutcome(primaryPathwayId);
  const suggested = outcome?.suggestedPathwayIds ?? [];
  return uniqueOrdered(
    suggested.filter(
      (id) =>
        publishedIds.has(id) && id !== primaryPathwayId && id !== alternativePathwayId,
    ),
  ).slice(0, 2);
}

function resolveClosestPathwayId(
  intentId: string | null,
  directionId: string | null,
  publishedIds: Set<string>,
): string | undefined {
  if (intentId) {
    const intentMapping = contentRepository
      .getIntentPathwayMap()
      .find((entry) => entry.intentId === intentId);
    if (
      intentMapping?.fallbackPathwayId &&
      publishedIds.has(intentMapping.fallbackPathwayId)
    ) {
      return intentMapping.fallbackPathwayId;
    }
  }

  if (directionId) {
    const directionPathways = contentRepository.resolveDirectionPathwayIds(directionId);
    const publishedDirectionPathway = directionPathways.find((id) =>
      publishedIds.has(id),
    );
    if (publishedDirectionPathway) return publishedDirectionPathway;
  }

  const foundationId = contentRepository.getFoundationPathwayId();
  if (foundationId && publishedIds.has(foundationId)) {
    return foundationId;
  }

  return undefined;
}

function isStrongMatchPathway(
  pathwayId: string,
  intentId: string | null,
  directionId: string | null,
  roleId: string | null,
  userContext: UserContext | undefined,
  publishedIds: Set<string>,
  foundationId?: string,
): boolean {
  if (intentId) {
    const intentMapping = contentRepository
      .getIntentPathwayMap()
      .find((entry) => entry.intentId === intentId);
    if (intentMapping?.pathwayIds.includes(pathwayId)) {
      return publishedIds.has(pathwayId);
    }
  }

  if (userContext?.specializationTrack) {
    const trackPathway = specializationTrackPathwayId(userContext.specializationTrack);
    if (trackPathway === pathwayId) return true;
  }

  if (directionId) {
    const directionPathways = contentRepository.resolveDirectionPathwayIds(
      directionId,
      roleId ?? undefined,
    );
    if (directionPathways.includes(pathwayId)) return true;
  }

  if (
    pathwayId === foundationId &&
    (intentId === "understand" || directionId === "learn")
  ) {
    return true;
  }

  return false;
}

function isGenericFallbackPathway(pathwayId: string, foundationId?: string): boolean {
  return pathwayId === foundationId || pathwayId === "explore-cardano";
}

function isMeaningfulAlternative(
  primaryPathwayId: string,
  candidatePathwayId: string,
  intentId: string | null,
  directionId: string | null,
  roleId: string | null,
  userContext: UserContext | undefined,
  publishedIds: Set<string>,
  foundationId?: string,
): boolean {
  if (candidatePathwayId === primaryPathwayId) return false;
  if (isGenericFallbackPathway(candidatePathwayId, foundationId)) return false;

  if (
    candidatePathwayId === "start-building-on-cardano" &&
    intentId !== "build" &&
    directionId !== "build"
  ) {
    return false;
  }

  if (
    candidatePathwayId === "get-started-with-cardano-governance" &&
    intentId !== "governance" &&
    directionId !== "govern"
  ) {
    return false;
  }

  if (intentId) {
    const intentMapping = contentRepository
      .getIntentPathwayMap()
      .find((entry) => entry.intentId === intentId);
    if (intentMapping?.pathwayIds.includes(candidatePathwayId)) {
      return true;
    }
  }

  return isStrongMatchPathway(
    candidatePathwayId,
    intentId,
    directionId,
    roleId,
    userContext,
    publishedIds,
    foundationId,
  );
}

function pickPrimaryPathwayId(
  validCandidates: string[],
  intentId: string | null,
  directionId: string | null,
  roleId: string | null,
  userContext: UserContext | undefined,
  publishedIds: Set<string>,
  foundationId?: string,
): string {
  const strongMatches = validCandidates.filter((pathwayId) =>
    isStrongMatchPathway(
      pathwayId,
      intentId,
      directionId,
      roleId,
      userContext,
      publishedIds,
      foundationId,
    ),
  );

  if (strongMatches.length === 0) {
    return validCandidates[0];
  }

  const rulesByPathwayId = new Map(
    contentRepository.getPathwayEntryRules().map((rule) => [rule.pathwayId, rule]),
  );

  const intentRuleMatches = strongMatches.filter((pathwayId) => {
    const rule = rulesByPathwayId.get(pathwayId);
    return rule?.anyOf?.some((condition) => condition.intentId === intentId) ?? false;
  });
  if (intentRuleMatches.length > 0) {
    return intentRuleMatches[0];
  }

  const contextualMatches = strongMatches.filter((pathwayId) => {
    if (
      userContext?.devExperience === "cardano" &&
      pathwayId === "smart-contract-development"
    ) {
      return true;
    }
    if (userContext?.specializationTrack) {
      return (
        specializationTrackPathwayId(userContext.specializationTrack) === pathwayId
      );
    }
    return false;
  });
  if (contextualMatches.length > 0) {
    return contextualMatches[0];
  }

  if (intentId) {
    const intentMapping = contentRepository
      .getIntentPathwayMap()
      .find((entry) => entry.intentId === intentId);
    const intentMatch = strongMatches.find((pathwayId) =>
      intentMapping?.pathwayIds.includes(pathwayId),
    );
    if (intentMatch) {
      return intentMatch;
    }
  }

  const specificMatch = strongMatches.find((pathwayId) => {
    const rule = rulesByPathwayId.get(pathwayId);
    return rule && !rule.always;
  });
  return specificMatch ?? strongMatches[0];
}

function pickAlternativePathwayId(
  validCandidates: string[],
  primaryPathwayId: string,
  intentId: string | null,
  directionId: string | null,
  roleId: string | null,
  userContext: UserContext | undefined,
  publishedIds: Set<string>,
  foundationId?: string,
): string | undefined {
  for (const candidatePathwayId of validCandidates) {
    if (candidatePathwayId === primaryPathwayId) continue;
    if (
      isMeaningfulAlternative(
        primaryPathwayId,
        candidatePathwayId,
        intentId,
        directionId,
        roleId,
        userContext,
        publishedIds,
        foundationId,
      )
    ) {
      return candidatePathwayId;
    }
  }
  return undefined;
}

function resolveFromValidPathways(
  valid: string[],
  locale: SupportedLocale,
  userContext: UserContext | undefined,
  baseContext: Partial<PathwayRecommendation>,
  intentId: string | null,
  directionId: string | null,
  roleId: string | null,
  publishedIds: Set<string>,
  foundationId?: string,
): PathwayRecommendation {
  const primary = pickPrimaryPathwayId(
    valid,
    intentId,
    directionId,
    roleId,
    userContext,
    publishedIds,
    foundationId,
  );
  const alternative = pickAlternativePathwayId(
    valid,
    primary,
    intentId,
    directionId,
    roleId,
    userContext,
    publishedIds,
    foundationId,
  );
  const matchState: RecommendationMatchState = isStrongMatchPathway(
    primary,
    intentId,
    directionId,
    roleId,
    userContext,
    publishedIds,
    foundationId,
  )
    ? "strong_match"
    : "closest_available";

  return resolvePathwayRecommendation(primary, locale, userContext, baseContext, {
    matchState,
    alternativePathwayIds: alternative ? [alternative] : undefined,
    publishedIds,
  });
}

function resolvePathwayRecommendation(
  pathwayId: string,
  locale: SupportedLocale,
  userContext: UserContext | undefined,
  baseContext: Partial<PathwayRecommendation>,
  options: {
    matchState: RecommendationMatchState;
    alternativePathwayIds?: string[];
    publishedIds: Set<string>;
  },
): PathwayRecommendation {
  const entryStepId = contentRepository.resolveEntryStepId(pathwayId, userContext);
  const pathway = contentRepository.getPathwayById(pathwayId, locale);
  const alternativePathwayId = options.alternativePathwayIds?.[0];
  return emptyRecommendation({
    ...baseContext,
    pathwayId,
    matchState: options.matchState,
    reasonKey: "direction_pathway_available",
    status: "available",
    entryStepId: entryStepId ?? pathway?.entryPoints[0]?.stepId,
    recommendedPrerequisiteIds: resolvePrerequisiteGuidance(pathwayId, userContext),
    alternativePathwayIds: options.alternativePathwayIds,
    relatedPathwayIds: resolveRelatedPathwayIds(
      pathwayId,
      alternativePathwayId,
      options.publishedIds,
    ),
  });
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

    const resolveFromCandidates = (candidateIds: string[]) => {
      const valid = pickValidPathwaysFromCandidates(
        candidateIds,
        resolutionCtx,
        userContext,
        foundationId,
      );
      if (!valid.length) return null;
      return resolveFromValidPathways(
        valid,
        locale,
        userContext,
        baseContext,
        intentId,
        directionId,
        roleId,
        publishedIds,
        foundationId,
      );
    };

    if (!completedFoundation && intentId) {
      const candidateIds = buildCandidatePathwayIds({
        intentId,
        directionId,
        roleId,
        userContext,
        publishedIds,
      });
      const resolved = resolveFromCandidates(candidateIds);
      if (resolved) return resolved;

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
            closestPathwayId: intentMapping.fallbackPathwayId,
            reasonKey: reasonKeys[intentId]?.default ?? "direction_pending",
            status: "intent_only",
            matchState: "closest_available",
          });
        }

        const reasonKeys = contentRepository.getGuidedFinderDefinition().reasonKeys;
        return emptyRecommendation({
          ...baseContext,
          pathwayId: null,
          reasonKey: reasonKeys[intentId]?.default ?? "direction_pending",
          status: "direction_pending",
          matchState: "closest_available",
          closestPathwayId: resolveClosestPathwayId(
            intentId,
            directionId,
            publishedIds,
          ),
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
      const filteredCandidates = candidateIds.filter(
        (id) => !(completedFoundation && id === foundationId),
      );
      const valid = pickValidPathwaysFromCandidates(
        filteredCandidates,
        buildResolutionContext(intentId, directionId, userContext),
        userContext,
        foundationId,
      );
      if (valid.length > 0) {
        return resolveFromValidPathways(
          valid,
          locale,
          userContext,
          { ...baseContext, directionId },
          intentId,
          directionId,
          roleId,
          publishedIds,
          foundationId,
        );
      }

      const ecosystemResourceIds = contentRepository.resolveDirectionResourceIds(
        directionId,
        roleId ?? undefined,
        devExperience,
      );
      const closestPathwayId = resolveClosestPathwayId(
        intentId,
        directionId,
        publishedIds,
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
          matchState: "no_direct_pathway",
          closestPathwayId,
        });
      }

      return emptyRecommendation({
        ...baseContext,
        directionId,
        pathwayId: null,
        reasonKey: "direction_pending",
        status: "direction_pending",
        matchState: closestPathwayId ? "closest_available" : "unknown",
        closestPathwayId,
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
      const resolved = resolveFromCandidates(candidateIds);
      if (resolved) return resolved;
    }

    if (!intentId) {
      return emptyRecommendation({
        ...baseContext,
        reasonKey: "unknown",
        status: "unknown",
        matchState: "unknown",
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
          closestPathwayId: intentMapping.fallbackPathwayId,
          reasonKey,
          status: "intent_only",
          matchState: "closest_available",
        });
      }
    }

    return emptyRecommendation({
      ...baseContext,
      reasonKey,
      status: "direction_pending",
      matchState: "closest_available",
      closestPathwayId: resolveClosestPathwayId(intentId, directionId, publishedIds),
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
