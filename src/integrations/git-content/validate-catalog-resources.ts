import type { CatalogResource } from "../../../content/schemas/content";
import { catalogResourceSchema } from "../../../content/schemas/content";

export function validateCatalogResources(resources: CatalogResource[]): void {
  const seenIds = new Set<string>();
  for (const resource of resources) {
    catalogResourceSchema.parse(resource);
    if (seenIds.has(resource.id)) {
      throw new Error(`Duplicate resource id "${resource.id}" in resources.yaml`);
    }
    seenIds.add(resource.id);
  }
}
