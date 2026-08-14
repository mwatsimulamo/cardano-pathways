import { parse as parseYaml } from "yaml";
import { resolveContentLocale, sourceLocale } from "@/app/locale-registry";
import {
  catalogAliasesSchema,
  catalogDiscoveryIntentsSchema,
  catalogGoalsSchema,
  catalogGuidedFinderSchema,
  catalogIntentPathwaysSchema,
  catalogPathwaySchema,
  catalogResourcesSchema,
  catalogStepSchema,
  catalogDirectionsSchema,
  catalogDirectionResourcesSchema,
  catalogDirectionPathwaysSchema,
  catalogIntentDirectionSchema,
  catalogRoleOptionsSchema,
  catalogPathwayOutcomesSchema,
  catalogPathwayCheckpointsSchema,
  catalogPathwayEntryRulesSchema,
  catalogPathwaySpecializationsSchema,
  localeGoalsSchema,
  localePathwaySchema,
  stepFrontmatterSchema,
  type ResolvedGoal,
  type ResolvedPathway,
  type ResolvedPathwayCheckpoint,
  type ResolvedResource,
  type ResolvedStep,
  type SupportedLocale,
  type UserContext,
} from "../../../content/schemas/content";
import { validateStepResourceReferences } from "./validate-step-resources";
import {
  validateDirectionResourceReferences,
  resolveDirectionResourceIdsFromRoutes,
} from "./validate-direction-resources";
import {
  validateCatalogResources,
  validatePathwayCatalog,
} from "./validate-catalog-resources";
import { validatePathwayOutcomes } from "./validate-pathway-outcomes";
import { validatePathwayCheckpoints } from "./validate-pathway-checkpoints";
import { validatePathwayGraph } from "./validate-pathway-graph";
import { resolveEntryStepId } from "./resolve-entry-step";
import {
  buildPathwayCatalogOrder,
  flattenDirectionPathwayOrder,
  resolvePathwayDirectionIds,
  resolvePrimaryDirectionId,
  sortPathwayLibraryEntries,
  type PathwayLibraryEntry,
} from "@/domain/pathway-library";

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: raw.trim() };
  }

  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const value = line
      .slice(colonIndex + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    data[key] = value;
  }

  return { data, body: match[2].trim() };
}

const catalogGoalFiles = import.meta.glob("../../../content/catalog/goals.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const catalogResourceFiles = import.meta.glob(
  "../../../content/catalog/resources.yaml",
  {
    eager: true,
    query: "?raw",
    import: "default",
  },
) as Record<string, string>;

const catalogPathwayFiles = import.meta.glob(
  "../../../content/catalog/pathways/*.yaml",
  {
    eager: true,
    query: "?raw",
    import: "default",
  },
) as Record<string, string>;

const catalogStepFiles = import.meta.glob("../../../content/catalog/steps/**/*.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const localeGoalFiles = import.meta.glob("../../../content/locales/*/goals.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const localeResourceFiles = import.meta.glob(
  "../../../content/locales/*/resources.yaml",
  {
    eager: true,
    query: "?raw",
    import: "default",
  },
) as Record<string, string>;

const localePathwayFiles = import.meta.glob(
  "../../../content/locales/*/pathways/*.yaml",
  {
    eager: true,
    query: "?raw",
    import: "default",
  },
) as Record<string, string>;

const localeStepFiles = import.meta.glob("../../../content/locales/*/steps/**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const catalogDiscoveryIntentFiles = import.meta.glob(
  "../../../content/catalog/discovery/intents.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogIntentPathwayFiles = import.meta.glob(
  "../../../content/catalog/discovery/intent-pathways.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogAliasFiles = import.meta.glob(
  "../../../content/catalog/discovery/aliases.yaml",
  {
    eager: true,
    query: "?raw",
    import: "default",
  },
) as Record<string, string>;

const catalogGuidedFinderFiles = import.meta.glob(
  "../../../content/catalog/discovery/guided-finder.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localeDiscoveryIntentFiles = import.meta.glob(
  "../../../content/locales/*/discovery/intents.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localeGuidedFinderFiles = import.meta.glob(
  "../../../content/locales/*/discovery/guided-finder.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localeRecommendationFiles = import.meta.glob(
  "../../../content/locales/*/discovery/recommendations.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogDirectionsFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/directions.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogDirectionResourcesFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/direction-resources.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogDirectionPathwaysFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/direction-pathways.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogIntentDirectionFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/intent-direction.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogRoleOptionsFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/role-options.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogPathwayOutcomesFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/pathway-outcomes.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogPathwayCheckpointFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/pathway-checkpoints.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogPathwayEntryRulesFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/pathway-entry-rules.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const catalogPathwaySpecializationsFiles = import.meta.glob(
  "../../../content/catalog/ecosystem/pathway-specializations.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localePathwayOutcomeFiles = import.meta.glob(
  "../../../content/locales/*/ecosystem/pathway-outcomes.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localePathwaySpecializationFiles = import.meta.glob(
  "../../../content/locales/*/ecosystem/pathway-specializations.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localeEcosystemOutcomeFiles = import.meta.glob(
  "../../../content/locales/*/ecosystem/direction-outcomes.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localeEcosystemGuidedContextFiles = import.meta.glob(
  "../../../content/locales/*/ecosystem/guided-context.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const localePathwayCheckpointFiles = import.meta.glob(
  "../../../content/locales/*/ecosystem/pathway-checkpoints.yaml",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

function loadPathwayOutcomesCatalog() {
  const raw = Object.values(catalogPathwayOutcomesFiles)[0];
  return catalogPathwayOutcomesSchema.parse(parseYaml(raw)).outcomes;
}

function loadPathwayCheckpointsCatalog() {
  const raw = Object.values(catalogPathwayCheckpointFiles)[0];
  return catalogPathwayCheckpointsSchema.parse(parseYaml(raw)).checkpoints;
}

function loadPathwayEntryRulesCatalog() {
  const raw = Object.values(catalogPathwayEntryRulesFiles)[0];
  return catalogPathwayEntryRulesSchema.parse(parseYaml(raw)).rules;
}

function loadPathwaySpecializationsCatalog() {
  const raw = Object.values(catalogPathwaySpecializationsFiles)[0];
  return catalogPathwaySpecializationsSchema.parse(parseYaml(raw)).choices;
}

function loadCatalogGoals() {
  const raw = Object.values(catalogGoalFiles)[0];
  return catalogGoalsSchema.parse(parseYaml(raw)).goals;
}

function loadCatalogResources() {
  const raw = Object.values(catalogResourceFiles)[0];
  return catalogResourcesSchema.parse(parseYaml(raw)).resources;
}

function loadCatalogPathways() {
  return Object.values(catalogPathwayFiles).map((raw) =>
    catalogPathwaySchema.parse(parseYaml(raw)),
  );
}

function loadCatalogSteps() {
  return Object.values(catalogStepFiles).map((raw) =>
    catalogStepSchema.parse(parseYaml(raw)),
  );
}

function loadLocaleGoals(locale: SupportedLocale) {
  const entry = Object.entries(localeGoalFiles).find(([path]) =>
    path.includes(`/locales/${locale}/`),
  );
  if (!entry) return [];
  return localeGoalsSchema.parse(parseYaml(entry[1])).goals;
}

function loadLocaleResources(locale: SupportedLocale) {
  const entry = Object.entries(localeResourceFiles).find(([path]) =>
    path.includes(`/locales/${locale}/`),
  );
  if (!entry) return [];
  const parsed = parseYaml(entry[1]) as {
    resources: Array<{ id: string; title: string; description: string }>;
  };
  return parsed.resources;
}

function loadLocalePathways(locale: SupportedLocale) {
  return Object.entries(localePathwayFiles)
    .filter(([path]) => path.includes(`/locales/${locale}/`))
    .map(([, raw]) => localePathwaySchema.parse(parseYaml(raw)));
}

function loadLocaleSteps(locale: SupportedLocale) {
  const steps: Array<{ id: string; pathwayId: string; raw: string }> = [];

  for (const [path, raw] of Object.entries(localeStepFiles)) {
    if (!path.includes(`/locales/${locale}/`)) continue;
    const pathwayMatch = path.match(/steps\/([^/]+)\/([^/]+)\.md$/);
    if (!pathwayMatch) continue;
    steps.push({ id: pathwayMatch[2], pathwayId: pathwayMatch[1], raw });
  }

  return steps;
}

function loadDiscoveryIntentsCatalog() {
  const raw = Object.values(catalogDiscoveryIntentFiles)[0];
  return catalogDiscoveryIntentsSchema.parse(parseYaml(raw)).intents;
}

function loadIntentPathwaysCatalog() {
  const raw = Object.values(catalogIntentPathwayFiles)[0];
  return catalogIntentPathwaysSchema.parse(parseYaml(raw)).mappings;
}

function loadAliasesCatalog() {
  const raw = Object.values(catalogAliasFiles)[0];
  return catalogAliasesSchema.parse(parseYaml(raw)).aliases;
}

function loadGuidedFinderCatalog() {
  const raw = Object.values(catalogGuidedFinderFiles)[0];
  return catalogGuidedFinderSchema.parse(parseYaml(raw));
}

function loadCatalogDirections() {
  const raw = Object.values(catalogDirectionsFiles)[0];
  return catalogDirectionsSchema.parse(parseYaml(raw)).directions;
}

function loadDirectionResourceRoutes() {
  const raw = Object.values(catalogDirectionResourcesFiles)[0];
  return catalogDirectionResourcesSchema.parse(parseYaml(raw)).routes;
}

function loadDirectionPathwayMappings() {
  const raw = Object.values(catalogDirectionPathwaysFiles)[0];
  return catalogDirectionPathwaysSchema.parse(parseYaml(raw)).mappings;
}

function loadIntentDirectionMappings() {
  const raw = Object.values(catalogIntentDirectionFiles)[0];
  return catalogIntentDirectionSchema.parse(parseYaml(raw)).mappings;
}

function loadRoleOptionsCatalog() {
  const raw = Object.values(catalogRoleOptionsFiles)[0];
  return catalogRoleOptionsSchema.parse(parseYaml(raw));
}

function loadLocaleDiscoveryYaml<T>(
  locale: SupportedLocale,
  files: Record<string, string>,
): T | null {
  const resolved = resolveContentLocale(locale);
  const entry =
    Object.entries(files).find(([path]) => path.includes(`/locales/${resolved}/`)) ??
    (resolved !== sourceLocale
      ? Object.entries(files).find(([path]) =>
          path.includes(`/locales/${sourceLocale}/`),
        )
      : undefined);
  if (!entry) return null;
  return parseYaml(entry[1]) as T;
}

export class GitContentRepository {
  private catalogGoals = loadCatalogGoals();
  private catalogResources = loadCatalogResources();
  private catalogPathways = loadCatalogPathways();
  private catalogSteps = loadCatalogSteps();
  private discoveryIntents = loadDiscoveryIntentsCatalog();
  private intentPathwayMappings = loadIntentPathwaysCatalog();
  private intentAliases = loadAliasesCatalog();
  private guidedFinderCatalog = loadGuidedFinderCatalog();
  private catalogDirections = loadCatalogDirections();
  private directionResourceRoutes = loadDirectionResourceRoutes();
  private directionPathwayMappings = loadDirectionPathwayMappings();
  private intentDirectionMappings = loadIntentDirectionMappings();
  private roleOptionsCatalog = loadRoleOptionsCatalog();
  private pathwayOutcomes = loadPathwayOutcomesCatalog();
  private pathwayCheckpoints = loadPathwayCheckpointsCatalog();
  private pathwayEntryRules = loadPathwayEntryRulesCatalog();
  private pathwaySpecializations = loadPathwaySpecializationsCatalog();

  constructor() {
    validateCatalogResources(this.catalogResources);
    validatePathwayCatalog(this.catalogPathways);
    validateStepResourceReferences(this.catalogSteps, this.catalogResources);
    validateDirectionResourceReferences(
      this.directionResourceRoutes,
      this.catalogResources,
      new Set(this.catalogDirections.map((direction) => direction.id)),
    );
    validatePathwayOutcomes(
      this.pathwayOutcomes,
      new Set(
        this.catalogPathways.filter((p) => p.status === "published").map((p) => p.id),
      ),
      new Set(this.catalogDirections.map((direction) => direction.id)),
    );
    validatePathwayCheckpoints(
      this.pathwayCheckpoints,
      new Set(
        this.catalogPathways.filter((p) => p.status === "published").map((p) => p.id),
      ),
    );
    validatePathwayGraph(
      this.catalogPathways,
      this.pathwayOutcomes,
      this.pathwaySpecializations,
    );
  }

  private withFallbackLocale(locale: SupportedLocale): SupportedLocale {
    return resolveContentLocale(locale);
  }

  getGoals(locale: SupportedLocale): ResolvedGoal[] {
    const resolvedLocale = this.withFallbackLocale(locale);
    const localeGoals = loadLocaleGoals(resolvedLocale);
    const fallbackGoals =
      resolvedLocale === sourceLocale ? [] : loadLocaleGoals(sourceLocale);

    return this.catalogGoals
      .filter((goal) => goal.status === "published")
      .map((catalogGoal) => {
        const localeGoal =
          localeGoals.find((g) => g.id === catalogGoal.id) ??
          fallbackGoals.find((g) => g.id === catalogGoal.id);
        if (!localeGoal) {
          throw new Error(`Missing locale goal: ${catalogGoal.id} (${resolvedLocale})`);
        }
        return { ...catalogGoal, ...localeGoal };
      });
  }

  getGoal(slug: string, locale: SupportedLocale): ResolvedGoal | undefined {
    return this.getGoals(locale).find((goal) => goal.slug === slug);
  }

  getPathways(locale: SupportedLocale): ResolvedPathway[] {
    const resolvedLocale = this.withFallbackLocale(locale);
    const localePathways = loadLocalePathways(resolvedLocale);
    const fallbackPathways =
      resolvedLocale === sourceLocale ? [] : loadLocalePathways(sourceLocale);

    return this.catalogPathways
      .filter((pathway) => pathway.status === "published")
      .map((catalogPathway) => {
        const localePathway =
          localePathways.find((p) => p.id === catalogPathway.id) ??
          fallbackPathways.find((p) => p.id === catalogPathway.id);
        if (!localePathway) {
          throw new Error(
            `Missing locale pathway: ${catalogPathway.id} (${resolvedLocale})`,
          );
        }
        return { ...catalogPathway, ...localePathway };
      });
  }

  getPathway(slug: string, locale: SupportedLocale): ResolvedPathway | undefined {
    return this.getPathways(locale).find((pathway) => pathway.slug === slug);
  }

  getPathwayById(id: string, locale: SupportedLocale): ResolvedPathway | undefined {
    return this.getPathways(locale).find((pathway) => pathway.id === id);
  }

  getStep(
    pathwayId: string,
    stepId: string,
    locale: SupportedLocale,
  ): ResolvedStep | undefined {
    const catalogStep = this.catalogSteps.find(
      (step) => step.pathwayId === pathwayId && step.id === stepId,
    );
    if (!catalogStep) return undefined;

    const resolvedLocale = this.withFallbackLocale(locale);
    const localeStep = loadLocaleSteps(resolvedLocale).find(
      (step) => step.pathwayId === pathwayId && step.id === stepId,
    );
    const fallbackStep =
      resolvedLocale === sourceLocale
        ? undefined
        : loadLocaleSteps(sourceLocale).find(
            (step) => step.pathwayId === pathwayId && step.id === stepId,
          );
    const selectedStep = localeStep ?? fallbackStep;
    if (!selectedStep) return undefined;

    const { data, body } = parseFrontmatter(selectedStep.raw);
    const frontmatter = stepFrontmatterSchema.parse(data);

    return {
      id: catalogStep.id,
      pathwayId: catalogStep.pathwayId,
      title: frontmatter.title,
      body,
      whyItMatters: frontmatter.whyItMatters,
      action: frontmatter.action,
      resourceIds: catalogStep.resourceIds,
      nextStepId: catalogStep.nextStepId ?? null,
    };
  }

  getPathwaySteps(pathwayId: string, locale: SupportedLocale): ResolvedStep[] {
    const pathway = this.catalogPathways.find((p) => p.id === pathwayId);
    if (!pathway) return [];

    return pathway.stepOrder
      .map((stepId) => this.getStep(pathwayId, stepId, locale))
      .filter((step): step is ResolvedStep => step !== undefined);
  }

  getResources(locale: SupportedLocale): ResolvedResource[] {
    const resolvedLocale = this.withFallbackLocale(locale);
    const localeResources = loadLocaleResources(resolvedLocale);
    const fallbackResources =
      resolvedLocale === sourceLocale ? [] : loadLocaleResources(sourceLocale);

    return this.catalogResources
      .filter((resource) => resource.reviewStatus !== "archived")
      .map((catalogResource) => {
        const localeResource =
          localeResources.find((r) => r.id === catalogResource.id) ??
          fallbackResources.find((r) => r.id === catalogResource.id);
        if (!localeResource) {
          throw new Error(
            `Missing locale resource: ${catalogResource.id} (${resolvedLocale})`,
          );
        }
        return { ...catalogResource, ...localeResource };
      });
  }

  getResourcesByIds(ids: string[], locale: SupportedLocale): ResolvedResource[] {
    const resources = this.getResources(locale);
    const byId = new Map(resources.map((resource) => [resource.id, resource]));
    return ids.map((id) => {
      const resource = byId.get(id);
      if (!resource) {
        throw new Error(`Resource not found for id "${id}" (${locale})`);
      }
      return resource;
    });
  }

  getDiscoveryIntents() {
    return this.discoveryIntents;
  }

  getIntentPathwayMap() {
    return this.intentPathwayMappings;
  }

  getIntentAliases(locale: SupportedLocale): Record<string, string[]> {
    const lang = resolveContentLocale(locale) === "fr" ? "fr" : "en";
    const result: Record<string, string[]> = {};
    for (const [intentId, byLang] of Object.entries(this.intentAliases)) {
      result[intentId] = byLang[lang] ?? byLang.en ?? [];
    }
    return result;
  }

  getGuidedFinderDefinition() {
    return this.guidedFinderCatalog;
  }

  getDiscoveryIntentLabels(locale: SupportedLocale): Record<string, string> {
    const parsed = loadLocaleDiscoveryYaml<{
      intents: Record<string, { label: string }>;
    }>(locale, localeDiscoveryIntentFiles);
    if (!parsed?.intents) return {};
    const labels: Record<string, string> = {};
    for (const [id, value] of Object.entries(parsed.intents)) {
      labels[id] = value.label;
    }
    return labels;
  }

  getGuidedFinderLocale(locale: SupportedLocale) {
    return loadLocaleDiscoveryYaml<Record<string, unknown>>(
      locale,
      localeGuidedFinderFiles,
    );
  }

  getRecommendationCopy(locale: SupportedLocale) {
    return loadLocaleDiscoveryYaml<{
      reasons: Record<string, string>;
      fallbackHint: string;
    }>(locale, localeRecommendationFiles);
  }

  getPublishedPathwayIds(): string[] {
    return this.catalogPathways
      .filter((p) => p.status === "published")
      .map((p) => p.id);
  }

  getDirections() {
    return this.catalogDirections;
  }

  getDirectionLabels(
    locale: SupportedLocale,
  ): Record<string, { title: string; shortDescription: string }> {
    const parsed = loadLocaleDiscoveryYaml<{
      directions: Record<string, { title: string; shortDescription: string }>;
    }>(locale, localeEcosystemOutcomeFiles);
    return parsed?.directions ?? {};
  }

  getEcosystemOutcomeCopy(locale: SupportedLocale) {
    return loadLocaleDiscoveryYaml<{
      directions: Record<string, { title: string; shortDescription: string }>;
      roles?: { contributeRole?: Record<string, string> };
      reasons: Record<string, string>;
      foundation: { foundationsKnown: string; whereNext: string; chooseHint: string };
    }>(locale, localeEcosystemOutcomeFiles);
  }

  getEcosystemGuidedContext(locale: SupportedLocale) {
    return loadLocaleDiscoveryYaml<{
      contextual: Record<string, { question: string; options: Record<string, string> }>;
    }>(locale, localeEcosystemGuidedContextFiles);
  }

  getIntentDirectionMap() {
    return this.intentDirectionMappings;
  }

  getDirectionPathwayMap() {
    return this.directionPathwayMappings;
  }

  getDirectionResourceRoutes() {
    return this.directionResourceRoutes;
  }

  resolveDirectionResourceIds(
    directionId: string,
    roleId?: string,
    devExperience?: UserContext["devExperience"],
  ): string[] {
    return resolveDirectionResourceIdsFromRoutes(
      this.directionResourceRoutes,
      directionId,
      roleId,
      devExperience,
    );
  }

  resolveDirectionIdForIntent(intentId: string): string | null {
    const mapping = this.intentDirectionMappings.find(
      (entry) => entry.intentId === intentId,
    );
    return mapping?.directionId ?? null;
  }

  resolveRoleIdFromContributeOption(optionId: string): string | undefined {
    return this.roleOptionsCatalog.contributeRole?.[optionId]?.roleId;
  }

  getFoundationPathwayId(): string | undefined {
    return this.catalogPathways.find((pathway) => pathway.kind === "foundation")?.id;
  }

  resolveDirectionPathwayIds(directionId: string, roleId?: string): string[] {
    const specific = this.directionPathwayMappings.find(
      (mapping) => mapping.directionId === directionId && mapping.roleId === roleId,
    );
    if (specific?.pathwayIds.length) return specific.pathwayIds;

    const general = this.directionPathwayMappings.find(
      (mapping) => mapping.directionId === directionId && !mapping.roleId,
    );
    return general?.pathwayIds ?? [];
  }

  resolveEntryStepId(pathwayId: string, userContext?: UserContext): string | undefined {
    const pathway = this.catalogPathways.find((entry) => entry.id === pathwayId);
    if (!pathway) return undefined;
    return resolveEntryStepId(pathway, userContext);
  }

  getPathwayOutcome(pathwayId: string) {
    return this.pathwayOutcomes.find((outcome) => outcome.pathwayId === pathwayId);
  }

  getPathwayCheckpoint(pathwayId: string) {
    return this.pathwayCheckpoints.find(
      (checkpoint) => checkpoint.pathwayId === pathwayId,
    );
  }

  getPathwayCheckpointCopy(locale: SupportedLocale) {
    return loadLocaleDiscoveryYaml<{
      checkpoints: Record<
        string,
        {
          title: string;
          intro: string;
          continueLabel: string;
          items?: Record<string, string>;
        }
      >;
    }>(locale, localePathwayCheckpointFiles)?.checkpoints;
  }

  getResolvedPathwayCheckpoint(
    pathwayId: string,
    locale: SupportedLocale,
  ): ResolvedPathwayCheckpoint | null {
    const checkpoint = this.getPathwayCheckpoint(pathwayId);
    if (!checkpoint || checkpoint.type !== "checklist") {
      return null;
    }

    const resolvedLocale = this.withFallbackLocale(locale);
    const copy =
      this.getPathwayCheckpointCopy(resolvedLocale)?.[pathwayId] ??
      (resolvedLocale === sourceLocale
        ? undefined
        : this.getPathwayCheckpointCopy(sourceLocale)?.[pathwayId]);

    if (!copy) return null;

    const items = checkpoint.itemIds
      .map((itemId) => ({
        id: itemId,
        label: copy.items?.[itemId] ?? "",
      }))
      .filter((item) => item.label.trim().length > 0);

    if (!items.length) return null;

    return {
      pathwayId: checkpoint.pathwayId,
      type: "checklist",
      optional: checkpoint.optional,
      title: copy.title,
      intro: copy.intro,
      continueLabel: copy.continueLabel,
      items,
    };
  }

  getPathwayOutcomeCopy(locale: SupportedLocale) {
    return loadLocaleDiscoveryYaml<{
      pathways: Record<string, { whereNext: string; chooseHint: string }>;
    }>(locale, localePathwayOutcomeFiles);
  }

  getSpecializationChoiceCopy(locale: SupportedLocale) {
    return loadLocaleDiscoveryYaml<{
      choices: Record<
        string,
        { question: string; hint: string; options: Record<string, string> }
      >;
    }>(locale, localePathwaySpecializationFiles)?.choices;
  }

  isPathwayOutcomeStep(pathwayId: string, stepId: string): boolean {
    const pathway = this.catalogPathways.find((entry) => entry.id === pathwayId);
    return (
      (pathway?.kind === "action" || pathway?.kind === "specialization") &&
      stepId.endsWith("-next-steps")
    );
  }

  /** @deprecated Use isPathwayOutcomeStep */
  isActionPathwayOutcomeStep(pathwayId: string, stepId: string): boolean {
    return this.isPathwayOutcomeStep(pathwayId, stepId);
  }

  getPathwayEntryRules() {
    return this.pathwayEntryRules;
  }

  getPathwaySpecializationChoices() {
    return this.pathwaySpecializations;
  }

  getSpecializationChoice(pathwayId: string, stepId: string) {
    return this.pathwaySpecializations.find(
      (choice) => choice.pathwayId === pathwayId && choice.stepId === stepId,
    );
  }

  getPathwayPrerequisites(pathwayId: string): string[] {
    return (
      this.catalogPathways.find((pathway) => pathway.id === pathwayId)?.prerequisites ??
      []
    );
  }

  getPathwayLibraryEntries(locale: SupportedLocale): PathwayLibraryEntry[] {
    const catalogOrder = buildPathwayCatalogOrder(
      this.catalogPathways,
      flattenDirectionPathwayOrder(this.directionPathwayMappings),
    );

    const entries = this.getPathways(locale).map((pathway) => ({
      pathway,
      stepCount: this.getPathwaySteps(pathway.id, locale).length,
      directionIds: resolvePathwayDirectionIds(
        pathway.id,
        this.directionPathwayMappings,
      ),
      primaryDirectionId: resolvePrimaryDirectionId(
        pathway.id,
        this.directionPathwayMappings,
      ),
      prerequisitePathwayIds: pathway.prerequisites,
      catalogOrder: catalogOrder.get(pathway.id) ?? Number.MAX_SAFE_INTEGER,
    }));

    return sortPathwayLibraryEntries(entries);
  }

  resolveDefaultEntryStepId(pathwayId: string): string | undefined {
    const pathway = this.catalogPathways.find((entry) => entry.id === pathwayId);
    if (!pathway) return undefined;
    return resolveEntryStepId(pathway, undefined);
  }
}

export const contentRepository = new GitContentRepository();
