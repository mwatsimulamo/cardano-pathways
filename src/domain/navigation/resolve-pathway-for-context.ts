import type { UserContext } from "../../../content/schemas/content";
import type { PathwayEntryRule } from "./pathway-entry-types";

export interface PathwayResolutionContext {
  userContext?: UserContext;
  intentId?: string | null;
  directionId?: string | null;
}

function matchesCondition(
  condition: NonNullable<PathwayEntryRule["anyOf"]>[number],
  ctx: PathwayResolutionContext,
): boolean {
  const user = ctx.userContext ?? {};
  const intentId = ctx.intentId ?? user.achievementIntentId ?? null;
  const directionId = ctx.directionId ?? user.directionId ?? null;

  if (
    condition.specializationTrack &&
    user.specializationTrack !== condition.specializationTrack
  ) {
    return false;
  }
  if (condition.intentId && intentId !== condition.intentId) return false;
  if (condition.directionId && directionId !== condition.directionId) return false;
  if (condition.roleId && user.roleId !== condition.roleId) return false;
  if (condition.roleIdIn && (!user.roleId || !condition.roleIdIn.includes(user.roleId)))
    return false;
  if (
    condition.familiarityIn &&
    (!user.familiarity || !condition.familiarityIn.includes(user.familiarity))
  ) {
    return false;
  }
  if (
    condition.devExperienceIn &&
    (!user.devExperience || !condition.devExperienceIn.includes(user.devExperience))
  ) {
    return false;
  }
  if (condition.devExperience && user.devExperience !== condition.devExperience)
    return false;
  if (condition.completedFoundation === true && user.completedFoundation !== true)
    return false;
  return true;
}

export function pathwayEntryRuleMatches(
  rule: PathwayEntryRule,
  ctx: PathwayResolutionContext,
): boolean {
  if (rule.always) return true;
  if (!rule.anyOf?.length) return false;
  return rule.anyOf.some((condition) => matchesCondition(condition, ctx));
}

export function pickFirstMatchingPathway(
  candidateIds: string[],
  rulesByPathwayId: Map<string, PathwayEntryRule>,
  ctx: PathwayResolutionContext,
): string | null {
  for (const pathwayId of candidateIds) {
    const rule = rulesByPathwayId.get(pathwayId);
    if (!rule) continue;
    if (pathwayEntryRuleMatches(rule, ctx)) return pathwayId;
  }
  return null;
}
