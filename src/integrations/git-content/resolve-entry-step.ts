import type { CatalogPathway, UserContext } from "../../../content/schemas/content";

function matchesCondition(condition: string, userContext?: UserContext): boolean {
  if (condition.startsWith("devExperience:")) {
    const value = condition.slice("devExperience:".length);
    return userContext?.devExperience === value;
  }
  return false;
}

export function resolveEntryStepId(
  pathway: Pick<CatalogPathway, "entryPoints">,
  userContext?: UserContext,
): string | undefined {
  const { entryPoints } = pathway;
  if (!entryPoints.length) return undefined;

  for (const entry of entryPoints) {
    if (!entry.condition || entry.condition === "default") continue;
    if (matchesCondition(entry.condition, userContext)) {
      return entry.stepId;
    }
  }

  const defaultEntry = entryPoints.find(
    (entry) => !entry.condition || entry.condition === "default",
  );
  return defaultEntry?.stepId ?? entryPoints[0]?.stepId;
}
