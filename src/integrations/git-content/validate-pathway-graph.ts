import type { CatalogPathway, PathwayOutcome } from "../../../content/schemas/content";
import type { PathwaySpecializationChoice } from "./pathway-specialization-types";

const MAX_DEPTH = 8;

export function validatePathwayGraph(
  pathways: CatalogPathway[],
  outcomes: PathwayOutcome[],
  specializationChoices: PathwaySpecializationChoice[],
): void {
  const publishedIds = new Set(
    pathways.filter((p) => p.status === "published").map((p) => p.id),
  );
  const allIds = new Set(pathways.map((p) => p.id));

  for (const pathway of pathways) {
    for (const prerequisiteId of pathway.prerequisites) {
      if (!allIds.has(prerequisiteId)) {
        throw new Error(
          `Pathway "${pathway.id}" references unknown prerequisite "${prerequisiteId}"`,
        );
      }
    }
  }

  for (const outcome of outcomes) {
    if (!publishedIds.has(outcome.pathwayId)) {
      throw new Error(
        `Pathway outcome references unknown pathway "${outcome.pathwayId}"`,
      );
    }
    for (const pathwayId of outcome.suggestedPathwayIds) {
      if (!publishedIds.has(pathwayId)) {
        throw new Error(
          `Pathway outcome "${outcome.pathwayId}" references unpublished pathway "${pathwayId}"`,
        );
      }
    }
  }

  for (const choice of specializationChoices) {
    if (!publishedIds.has(choice.pathwayId)) {
      throw new Error(
        `Specialization choice references unknown pathway "${choice.pathwayId}"`,
      );
    }
    for (const option of choice.options) {
      if (option.pathwayId && !publishedIds.has(option.pathwayId)) {
        throw new Error(
          `Specialization option "${option.id}" references unpublished pathway "${option.pathwayId}"`,
        );
      }
    }
  }

  for (const outcome of outcomes) {
    detectCycle(outcome.pathwayId, outcomes, new Set(), 0);
  }
}

function detectCycle(
  startId: string,
  outcomes: PathwayOutcome[],
  visiting: Set<string>,
  depth: number,
): void {
  if (depth > MAX_DEPTH) {
    throw new Error(`Pathway outcome graph exceeds max depth from "${startId}"`);
  }
  if (visiting.has(startId)) {
    throw new Error(`Circular pathway outcome reference detected at "${startId}"`);
  }
  visiting.add(startId);
  const outcome = outcomes.find((entry) => entry.pathwayId === startId);
  if (outcome) {
    for (const nextId of outcome.suggestedPathwayIds) {
      detectCycle(nextId, outcomes, new Set(visiting), depth + 1);
    }
  }
}
