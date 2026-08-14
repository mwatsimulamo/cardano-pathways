import type { PathwayOutcome } from "../../../content/schemas/content";

export function validatePathwayOutcomes(
  outcomes: PathwayOutcome[],
  publishedPathwayIds: Set<string>,
  directionIds: Set<string>,
): void {
  const seenPathwayIds = new Set<string>();

  for (const outcome of outcomes) {
    if (seenPathwayIds.has(outcome.pathwayId)) {
      throw new Error(`Duplicate pathway outcome for "${outcome.pathwayId}"`);
    }
    seenPathwayIds.add(outcome.pathwayId);

    if (!publishedPathwayIds.has(outcome.pathwayId)) {
      throw new Error(
        `Pathway outcome references unknown pathway "${outcome.pathwayId}"`,
      );
    }

    for (const pathwayId of outcome.suggestedPathwayIds) {
      if (!publishedPathwayIds.has(pathwayId)) {
        throw new Error(
          `Pathway outcome "${outcome.pathwayId}" references unpublished pathway "${pathwayId}"`,
        );
      }
    }

    for (const directionId of outcome.suggestedDirectionIds) {
      if (!directionIds.has(directionId)) {
        throw new Error(
          `Pathway outcome "${outcome.pathwayId}" references unknown direction "${directionId}"`,
        );
      }
    }

    if (
      outcome.ecosystemFallbackDirectionId &&
      !directionIds.has(outcome.ecosystemFallbackDirectionId)
    ) {
      throw new Error(
        `Pathway outcome "${outcome.pathwayId}" references unknown ecosystem direction "${outcome.ecosystemFallbackDirectionId}"`,
      );
    }
  }
}
