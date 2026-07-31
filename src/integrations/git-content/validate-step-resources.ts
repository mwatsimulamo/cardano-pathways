import type { CatalogResource, CatalogStep } from "../../../content/schemas/content";

export function validateStepResourceReferences(
  steps: CatalogStep[],
  catalogResources: CatalogResource[],
): void {
  const knownIds = new Set(catalogResources.map((resource) => resource.id));

  for (const step of steps) {
    const seenOnStep = new Set<string>();
    for (const resourceId of step.resourceIds) {
      if (!knownIds.has(resourceId)) {
        throw new Error(
          `Unknown resource ID "${resourceId}" referenced by step "${step.id}" (pathway "${step.pathwayId}")`,
        );
      }
      if (seenOnStep.has(resourceId)) {
        throw new Error(
          `Duplicate resource ID "${resourceId}" on step "${step.id}" (pathway "${step.pathwayId}")`,
        );
      }
      seenOnStep.add(resourceId);
    }
  }
}
