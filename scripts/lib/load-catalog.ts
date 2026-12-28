import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import {
  catalogAliasesSchema,
  catalogDiscoveryIntentsSchema,
  catalogDirectionPathwaysSchema,
  catalogDirectionResourcesSchema,
  catalogDirectionsSchema,
  catalogGoalsSchema,
  catalogGuidedFinderSchema,
  catalogIntentDirectionSchema,
  catalogIntentPathwaysSchema,
  catalogPathwayEntryRulesSchema,
  catalogPathwayOutcomesSchema,
  catalogPathwayCheckpointsSchema,
  localePathwayCheckpointsSchema,
  catalogPathwaySchema,
  catalogPathwaySpecializationsSchema,
  catalogResourcesSchema,
  catalogRoleOptionsSchema,
  catalogStepSchema,
  localeGoalsSchema,
  localePathwaySchema,
} from "../../content/schemas/content.js";

function resolveProjectRoot(): string {
  const candidates = [
    process.cwd(),
    join(fileURLToPath(new URL(".", import.meta.url)), "../.."),
  ];
  for (const candidate of candidates) {
    if (existsSync(join(candidate, "content/catalog"))) {
      return candidate;
    }
  }
  return candidates[0]!;
}

const ROOT = resolveProjectRoot();
const CATALOG = join(ROOT, "content/catalog");
const LOCALES = join(ROOT, "content/locales");

function readYaml<T>(path: string): T {
  return parseYaml(readFileSync(path, "utf-8")) as T;
}

function listYamlFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listYamlFiles(fullPath));
    } else if (entry.name.endsWith(".yaml") || entry.name.endsWith(".yml")) {
      files.push(fullPath);
    }
  }
  return files;
}

function listLocaleFiles(locale: string): string[] {
  const localeDir = join(LOCALES, locale);
  const files: string[] = [];
  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else files.push(relative(localeDir, fullPath).replace(/\\/g, "/"));
    }
  }
  walk(localeDir);
  return files;
}

import {
  catalogExplorationSchema,
  localeExplorationSchema,
  resolveExploration,
  type Exploration,
} from "../../content/schemas/exploration.js";
import type { CatalogSnapshot } from "../../content/schemas/catalog-snapshot.js";

export type LoadedCatalog = CatalogSnapshot;

export function loadCatalogFromDisk(): CatalogSnapshot {
  const goals = catalogGoalsSchema.parse(readYaml(join(CATALOG, "goals.yaml"))).goals;
  const resources = catalogResourcesSchema.parse(
    readYaml(join(CATALOG, "resources.yaml")),
  ).resources;
  const pathways = listYamlFiles(join(CATALOG, "pathways")).map((file) =>
    catalogPathwaySchema.parse(readYaml(file)),
  );
  const steps = listYamlFiles(join(CATALOG, "steps")).map((file) =>
    catalogStepSchema.parse(readYaml(file)),
  );
  const directions = catalogDirectionsSchema.parse(
    readYaml(join(CATALOG, "ecosystem/directions.yaml")),
  ).directions;
  const directionResourceRoutes = catalogDirectionResourcesSchema.parse(
    readYaml(join(CATALOG, "ecosystem/direction-resources.yaml")),
  ).routes;
  const directionPathwayMappings = catalogDirectionPathwaysSchema.parse(
    readYaml(join(CATALOG, "ecosystem/direction-pathways.yaml")),
  ).mappings;
  const pathwayOutcomes = catalogPathwayOutcomesSchema.parse(
    readYaml(join(CATALOG, "ecosystem/pathway-outcomes.yaml")),
  ).outcomes;
  const pathwayCheckpoints = catalogPathwayCheckpointsSchema.parse(
    readYaml(join(CATALOG, "ecosystem/pathway-checkpoints.yaml")),
  ).checkpoints;
  const pathwayEntryRules = catalogPathwayEntryRulesSchema.parse(
    readYaml(join(CATALOG, "ecosystem/pathway-entry-rules.yaml")),
  ).rules;
  const pathwaySpecializations = catalogPathwaySpecializationsSchema.parse(
    readYaml(join(CATALOG, "ecosystem/pathway-specializations.yaml")),
  ).choices;
  const intentPathwayMappings = catalogIntentPathwaysSchema.parse(
    readYaml(join(CATALOG, "discovery/intent-pathways.yaml")),
  ).mappings;
  const intentDirectionMappings = catalogIntentDirectionSchema.parse(
    readYaml(join(CATALOG, "ecosystem/intent-direction.yaml")),
  ).mappings;
  const roleOptions = catalogRoleOptionsSchema.parse(
    readYaml(join(CATALOG, "ecosystem/role-options.yaml")),
  );
  const discoveryIntents = catalogDiscoveryIntentsSchema.parse(
    readYaml(join(CATALOG, "discovery/intents.yaml")),
  ).intents;
  const aliases = catalogAliasesSchema.parse(
    readYaml(join(CATALOG, "discovery/aliases.yaml")),
  ).aliases;
  const guidedFinder = catalogGuidedFinderSchema.parse(
    readYaml(join(CATALOG, "discovery/guided-finder.yaml")),
  );

  const localePathways: CatalogSnapshot["localePathways"] = {};
  const localeGoals: CatalogSnapshot["localeGoals"] = {};
  const localeFiles: CatalogSnapshot["localeFiles"] = {};

  const localePathwayCheckpoints: CatalogSnapshot["localePathwayCheckpoints"] = {};

  for (const locale of ["en", "fr"]) {
    localeFiles[locale] = listLocaleFiles(locale);
    localePathways[locale] = listYamlFiles(join(LOCALES, locale, "pathways")).map(
      (file) => localePathwaySchema.parse(readYaml(file)),
    );
    const goalsFile = join(LOCALES, locale, "goals.yaml");
    localeGoals[locale] = localeGoalsSchema.parse(readYaml(goalsFile)).goals;
    localePathwayCheckpoints[locale] = localePathwayCheckpointsSchema.parse(
      readYaml(join(LOCALES, locale, "ecosystem/pathway-checkpoints.yaml")),
    ).checkpoints;
  }

  return {
    root: ROOT,
    goals,
    resources,
    pathways,
    steps,
    directions,
    directionResourceRoutes,
    directionPathwayMappings,
    pathwayOutcomes,
    pathwayCheckpoints,
    localePathwayCheckpoints,
    pathwayEntryRules,
    pathwaySpecializations,
    intentPathwayMappings,
    intentDirectionMappings,
    roleOptions,
    discoveryIntents,
    aliases,
    guidedFinder,
    localePathways,
    localeGoals,
    localeFiles,
  };
}

/** Reads every exploration in every language. Throws when a text is missing. */
export function loadExplorationsFromDisk(): Exploration[] {
  return listYamlFiles(join(CATALOG, "explorations")).flatMap((file) => {
    const catalog = catalogExplorationSchema.parse(readYaml(file));
    return ["en", "fr"].map((locale) =>
      resolveExploration(
        catalog,
        localeExplorationSchema.parse(
          readYaml(join(LOCALES, locale, "explorations", `${catalog.pathwayId}.yaml`)),
        ),
      ),
    );
  });
}
