import type {
  CatalogPathway,
  CatalogResource,
  CatalogStep,
} from "../../../content/schemas/content";
import type {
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
  catalogPathwaySpecializationsSchema,
  catalogRoleOptionsSchema,
  localeGoalsSchema,
  localePathwaySchema,
} from "../../../content/schemas/content";
import type { z } from "zod";

/**
 * In-memory catalog shape used by content:validate and content:status CLI commands.
 */
export interface CatalogSnapshot {
  root: string;
  goals: z.infer<typeof catalogGoalsSchema>["goals"];
  resources: CatalogResource[];
  pathways: CatalogPathway[];
  steps: CatalogStep[];
  directions: z.infer<typeof catalogDirectionsSchema>["directions"];
  directionResourceRoutes: z.infer<typeof catalogDirectionResourcesSchema>["routes"];
  directionPathwayMappings: z.infer<typeof catalogDirectionPathwaysSchema>["mappings"];
  pathwayOutcomes: z.infer<typeof catalogPathwayOutcomesSchema>["outcomes"];
  pathwayCheckpoints: z.infer<typeof catalogPathwayCheckpointsSchema>["checkpoints"];
  localePathwayCheckpoints: Record<
    string,
    z.infer<typeof localePathwayCheckpointsSchema>["checkpoints"]
  >;
  pathwayEntryRules: z.infer<typeof catalogPathwayEntryRulesSchema>["rules"];
  pathwaySpecializations: z.infer<
    typeof catalogPathwaySpecializationsSchema
  >["choices"];
  intentPathwayMappings: z.infer<typeof catalogIntentPathwaysSchema>["mappings"];
  intentDirectionMappings: z.infer<typeof catalogIntentDirectionSchema>["mappings"];
  roleOptions: z.infer<typeof catalogRoleOptionsSchema>;
  discoveryIntents: z.infer<typeof catalogDiscoveryIntentsSchema>["intents"];
  aliases: z.infer<typeof catalogAliasesSchema>["aliases"];
  guidedFinder: z.infer<typeof catalogGuidedFinderSchema>;
  localePathways: Record<string, z.infer<typeof localePathwaySchema>[]>;
  localeGoals: Record<string, z.infer<typeof localeGoalsSchema>["goals"]>;
  localeFiles: Record<string, string[]>;
}
