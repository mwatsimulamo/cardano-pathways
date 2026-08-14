import type { CatalogPathway, CatalogResource } from "../../../content/schemas/content";
import { catalogResourceSchema } from "../../../content/schemas/content";
import { ALLOWED_RESOURCE_URL_PROTOCOLS } from "./content-governance-config";

export class ContentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentValidationError";
  }
}

export function validateCatalogResources(resources: CatalogResource[]): void {
  const seenIds = new Set<string>();
  const seenUrls = new Map<string, string>();

  for (const resource of resources) {
    validateResourceUrl(resource.url, resource.id);
    catalogResourceSchema.parse(resource);

    if (seenIds.has(resource.id)) {
      throw new ContentValidationError(
        `Duplicate resource id "${resource.id}" in content/catalog/resources.yaml`,
      );
    }
    seenIds.add(resource.id);

    const previousId = seenUrls.get(resource.url);
    if (previousId) {
      throw new ContentValidationError(
        `Duplicate resource URL "${resource.url}" used by "${previousId}" and "${resource.id}" in content/catalog/resources.yaml`,
      );
    }
    seenUrls.set(resource.url, resource.id);

    if (!resource.reviewedBy?.trim()) {
      throw new ContentValidationError(
        `Resource "${resource.id}" is missing reviewedBy in content/catalog/resources.yaml`,
      );
    }
  }
}

export function validateResourceUrl(url: string, resourceId: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new ContentValidationError(
      `Resource "${resourceId}" has malformed URL "${url}" in content/catalog/resources.yaml`,
    );
  }

  if (
    !ALLOWED_RESOURCE_URL_PROTOCOLS.includes(
      parsed.protocol as (typeof ALLOWED_RESOURCE_URL_PROTOCOLS)[number],
    )
  ) {
    throw new ContentValidationError(
      `Resource "${resourceId}" uses disallowed URL protocol "${parsed.protocol}" — only HTTPS URLs are allowed in content/catalog/resources.yaml`,
    );
  }
}

export function validatePathwayCatalog(pathways: CatalogPathway[]): void {
  const seenIds = new Set<string>();
  const seenSlugs = new Map<string, string>();

  for (const pathway of pathways) {
    if (seenIds.has(pathway.id)) {
      throw new ContentValidationError(
        `Duplicate pathway id "${pathway.id}" in content/catalog/pathways/`,
      );
    }
    seenIds.add(pathway.id);

    const slugOwner = seenSlugs.get(pathway.slug);
    if (slugOwner) {
      throw new ContentValidationError(
        `Duplicate pathway slug "${pathway.slug}" used by "${slugOwner}" and "${pathway.id}"`,
      );
    }
    seenSlugs.set(pathway.slug, pathway.id);
  }
}
