import type { CatalogSnapshot } from "./catalog-snapshot";
import {
  validateCatalogResources,
  validatePathwayCatalog,
} from "./validate-catalog-resources";
import { validateStepResourceReferences } from "./validate-step-resources";
import { validateDirectionResourceReferences } from "./validate-direction-resources";
import { validatePathwayOutcomes } from "./validate-pathway-outcomes";
import { validatePathwayCheckpoints } from "./validate-pathway-checkpoints";
import { validatePathwayGraph } from "./validate-pathway-graph";

export function validateContentCatalog(catalog: CatalogSnapshot): void {
  validateCatalogResources(catalog.resources);
  validatePathwayCatalog(catalog.pathways);
  validateStepResourceReferences(catalog.steps, catalog.resources);
  validateDirectionResourceReferences(
    catalog.directionResourceRoutes,
    catalog.resources,
    new Set(catalog.directions.map((direction) => direction.id)),
  );

  const publishedPathwayIds = new Set(
    catalog.pathways
      .filter((pathway) => pathway.status === "published")
      .map((pathway) => pathway.id),
  );

  validatePathwayOutcomes(
    catalog.pathwayOutcomes,
    publishedPathwayIds,
    new Set(catalog.directions.map((direction) => direction.id)),
  );

  validatePathwayCheckpoints(catalog.pathwayCheckpoints, publishedPathwayIds, {
    en: catalog.localePathwayCheckpoints.en,
    fr: catalog.localePathwayCheckpoints.fr,
  });

  validatePathwayGraph(
    catalog.pathways,
    catalog.pathwayOutcomes,
    catalog.pathwaySpecializations,
  );

  validatePublishedPathwayLocales(catalog);
}

function validatePublishedPathwayLocales(catalog: CatalogSnapshot): void {
  const published = catalog.pathways.filter(
    (pathway) => pathway.status === "published",
  );

  for (const locale of ["en", "fr"] as const) {
    const localeIds = new Set(
      catalog.localePathways[locale]?.map((entry) => entry.id) ?? [],
    );
    for (const pathway of published) {
      if (!localeIds.has(pathway.id)) {
        throw new Error(
          `Missing locale pathway "${pathway.id}" for "${locale}" — add content/locales/${locale}/pathways/${pathway.id}.yaml`,
        );
      }
    }
  }
}
