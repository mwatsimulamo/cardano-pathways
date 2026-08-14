#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { loadCatalogFromDisk } from "./lib/load-catalog.js";
import {
  REVIEW_STALE_AFTER_MONTHS,
  REVIEW_STATUS_LABELS,
  isResourcePotentiallyStale,
} from "../src/integrations/git-content/content-governance-config.js";

function main(): void {
  const catalog = loadCatalogFromDisk();
  const published = catalog.pathways.filter(
    (pathway) => pathway.status === "published",
  );
  const byKind = published.reduce<Record<string, number>>((acc, pathway) => {
    acc[pathway.kind] = (acc[pathway.kind] ?? 0) + 1;
    return acc;
  }, {});

  const reviewCounts = catalog.resources.reduce<Record<string, number>>(
    (acc, resource) => {
      acc[resource.reviewStatus] = (acc[resource.reviewStatus] ?? 0) + 1;
      return acc;
    },
    {},
  );

  const staleResources = catalog.resources.filter((resource) =>
    isResourcePotentiallyStale(resource.lastReviewedAt, resource.reviewStatus),
  );

  const languages = parseYaml(
    readFileSync(join(catalog.root, "content/locales/languages.yaml"), "utf-8"),
  ) as {
    source: string;
    languages: Array<{ code: string }>;
  };

  console.log("Cardano Pathways — content status\n");
  console.log("Pathways");
  console.log(`  Published: ${published.length}`);
  for (const [kind, count] of Object.entries(byKind).sort()) {
    console.log(`  ${kind}: ${count}`);
  }
  console.log(`  Steps: ${catalog.steps.length}`);

  console.log("\nResources");
  console.log(`  Total: ${catalog.resources.length}`);
  for (const [status, count] of Object.entries(reviewCounts)) {
    const label =
      REVIEW_STATUS_LABELS[status as keyof typeof REVIEW_STATUS_LABELS] ?? status;
    console.log(`  ${label}: ${count}`);
  }
  console.log(
    `  Potentially stale (>${REVIEW_STALE_AFTER_MONTHS} months): ${staleResources.length}`,
  );
  if (staleResources.length > 0) {
    for (const resource of staleResources) {
      console.log(`    - ${resource.id} (last reviewed ${resource.lastReviewedAt})`);
    }
  }

  console.log("\nLocales");
  for (const language of languages.languages) {
    const code = language.code;
    if (code === languages.source) {
      console.log(`  ${code}: source`);
      continue;
    }
    const sourceFiles = catalog.localeFiles[languages.source] ?? [];
    const targetFiles = new Set(catalog.localeFiles[code] ?? []);
    const missing = sourceFiles.filter((file) => !targetFiles.has(file));
    console.log(
      `  ${code}: ${missing.length === 0 ? "complete" : `${missing.length} missing file(s)`}`,
    );
  }

  console.log("\nStructural integrity");
  console.log("  Run npm run content:validate for blocking checks.");
  console.log(
    "  Run npm run content:check-links for optional external URL availability (network-dependent).",
  );
}

main();
