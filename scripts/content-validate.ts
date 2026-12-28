#!/usr/bin/env tsx
import { loadCatalogFromDisk, loadExplorationsFromDisk } from "./lib/load-catalog.js";
import { validateContentCatalog } from "../src/integrations/git-content/validate-content-catalog.js";

function main(): void {
  console.log("Validating Cardano Pathways content catalog...\n");
  const catalog = loadCatalogFromDisk();

  try {
    validateContentCatalog(catalog);
    const resourceIds = new Set(catalog.resources.map((resource) => resource.id));
    const pathwayIds = new Set(
      catalog.pathways
        .filter((pathway) => pathway.status === "published")
        .map((pathway) => pathway.id),
    );
    for (const exploration of loadExplorationsFromDisk()) {
      const { pathwayId, nextPathwayId, realStepResourceId } = exploration;
      for (const id of [pathwayId, nextPathwayId]) {
        if (!pathwayIds.has(id)) {
          throw new Error(`Exploration "${pathwayId}": unknown pathway "${id}"`);
        }
      }
      if (!resourceIds.has(realStepResourceId)) {
        throw new Error(
          `Exploration "${pathwayId}": unknown resource "${realStepResourceId}"`,
        );
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Content validation failed:\n");
    console.error(`  ${message}`);
    console.error("\nFix the issue above, then run: npm run content:validate");
    process.exit(1);
  }

  const published = catalog.pathways.filter(
    (pathway) => pathway.status === "published",
  );
  console.log("Content validation passed.");
  console.log(`  Published pathways: ${published.length}`);
  console.log(`  Steps: ${catalog.steps.length}`);
  console.log(`  Resources: ${catalog.resources.length}`);
  console.log(`  Locales checked: en, fr`);
}

main();
