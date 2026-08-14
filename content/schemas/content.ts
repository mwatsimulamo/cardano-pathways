import { z } from "zod";

export const publisherTypeSchema = z.enum([
  "cardano-organization",
  "ecosystem-project",
  "community-initiative",
  "individual",
]);

export const reviewStatusSchema = z.enum([
  "verified-by-maintainers",
  "pending-review",
  "archived",
]);

export const catalogGoalSchema = z.object({
  id: z.string(),
  slug: z.string(),
  icon: z.string(),
  pathwayIds: z.array(z.string()),
  status: z.enum(["published", "draft", "archived"]).default("published"),
});

export const catalogGoalsSchema = z.object({
  goals: z.array(catalogGoalSchema),
});

export const catalogResourceSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  publisher: z.string(),
  publisherType: publisherTypeSchema,
  reviewStatus: reviewStatusSchema,
  lastReviewedAt: z.string(),
  reviewedBy: z.string(),
  sourceNotes: z.string().optional(),
  type: z.enum([
    "documentation",
    "tool",
    "video",
    "article",
    "community",
    "governance",
    "wallet",
    "repository",
  ]),
});

export const devExperienceSchema = z.enum([
  "beginner",
  "web2",
  "blockchain",
  "cardano",
]);

export const catalogResourcesSchema = z.object({
  resources: z.array(catalogResourceSchema),
});

export const entryPointSchema = z.object({
  id: z.string(),
  stepId: z.string(),
  labelKey: z.string(),
  condition: z.string().optional(),
});

export const catalogPathwaySchema = z.object({
  id: z.string(),
  slug: z.string(),
  goalIds: z.array(z.string()),
  stepOrder: z.array(z.string()),
  entryPoints: z.array(entryPointSchema),
  prerequisites: z.array(z.string()).default([]),
  status: z.enum(["published", "draft", "archived"]).default("published"),
  lastReviewedAt: z.string(),
  kind: z
    .enum(["foundation", "learning", "action", "specialization"])
    .default("learning"),
});

/** Step → catalog resource links (IDs only; canonical metadata lives in resources.yaml). */
export const catalogStepSchema = z.object({
  id: z.string(),
  pathwayId: z.string(),
  resourceIds: z.array(z.string()).default([]),
  nextStepId: z.string().nullable().optional(),
});

export const localeGoalSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
});

export const localeGoalsSchema = z.object({
  goals: z.array(localeGoalSchema),
});

export const localePathwaySchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  audience: z.string(),
  expectedOutcome: z.string().optional(),
});

export const stepFrontmatterSchema = z.object({
  id: z.string(),
  title: z.string(),
  whyItMatters: z.string(),
  action: z.string(),
});

export const catalogDiscoveryIntentsSchema = z.object({
  intents: z.array(z.object({ id: z.string() })),
});

export const catalogIntentPathwayMappingSchema = z.object({
  intentId: z.string(),
  pathwayIds: z.array(z.string()),
  fallbackPathwayId: z.string().optional(),
});

export const catalogIntentPathwaysSchema = z.object({
  mappings: z.array(catalogIntentPathwayMappingSchema),
});

export const catalogAliasesSchema = z.object({
  aliases: z.record(
    z.object({
      en: z.array(z.string()).default([]),
      fr: z.array(z.string()).default([]),
    }),
  ),
});

export const guidedFinderStepSchema = z.union([
  z.object({
    id: z.enum(["familiarity", "achievement"]),
    optionIds: z.array(z.string()),
  }),
  z.object({
    id: z.literal("contextual"),
    when: z.object({ achievement: z.string() }),
    questionId: z.string(),
    optionIds: z.array(z.string()),
  }),
]);

export const catalogGuidedFinderSchema = z.object({
  steps: z.array(guidedFinderStepSchema),
  reasonKeys: z.record(
    z.object({
      default: z.string(),
      new: z.string().optional(),
    }),
  ),
});

export const catalogDirectionSchema = z.object({
  id: z.string(),
});

export const catalogDirectionsSchema = z.object({
  directions: z.array(catalogDirectionSchema),
});

export const directionResourceRouteSchema = z.object({
  directionId: z.string(),
  roleId: z.string().optional(),
  devExperience: devExperienceSchema.optional(),
  resourceIds: z.array(z.string()).default([]),
});

export const catalogDirectionResourcesSchema = z.object({
  routes: z.array(directionResourceRouteSchema),
});

export const directionPathwayMappingSchema = z.object({
  directionId: z.string(),
  roleId: z.string().optional(),
  pathwayIds: z.array(z.string()).default([]),
});

export const catalogDirectionPathwaysSchema = z.object({
  mappings: z.array(directionPathwayMappingSchema),
});

export const pathwayOutcomeSchema = z.object({
  pathwayId: z.string(),
  suggestedPathwayIds: z.array(z.string()).default([]),
  suggestedDirectionIds: z.array(z.string()).default([]),
  ecosystemFallbackDirectionId: z.string().optional(),
});

export const catalogPathwayOutcomesSchema = z.object({
  outcomes: z.array(pathwayOutcomeSchema),
});

export const pathwayCheckpointTypeSchema = z.enum([
  "checklist",
  "knowledgeCheck",
  "tryIt",
]);

export const checklistPathwayCheckpointSchema = z.object({
  pathwayId: z.string(),
  type: z.literal("checklist"),
  optional: z.boolean().default(true),
  itemIds: z.array(z.string()).min(1),
});

export const knowledgeCheckPathwayCheckpointSchema = z.object({
  pathwayId: z.string(),
  type: z.literal("knowledgeCheck"),
  optional: z.boolean().default(true),
});

export const tryItPathwayCheckpointSchema = z.object({
  pathwayId: z.string(),
  type: z.literal("tryIt"),
  optional: z.boolean().default(true),
});

export const catalogPathwayCheckpointSchema = z.discriminatedUnion("type", [
  checklistPathwayCheckpointSchema,
  knowledgeCheckPathwayCheckpointSchema,
  tryItPathwayCheckpointSchema,
]);

export const catalogPathwayCheckpointsSchema = z.object({
  checkpoints: z.array(catalogPathwayCheckpointSchema),
});

export const localePathwayCheckpointsSchema = z.object({
  checkpoints: z.record(
    z.string(),
    z.object({
      title: z.string(),
      intro: z.string(),
      continueLabel: z.string(),
      items: z.record(z.string(), z.string()).optional(),
    }),
  ),
});

const pathwayEntryConditionSchema = z.object({
  specializationTrack: z.string().optional(),
  intentId: z.string().optional(),
  directionId: z.string().optional(),
  roleId: z.string().optional(),
  roleIdIn: z.array(z.string()).optional(),
  familiarityIn: z.array(z.enum(["new", "basic", "user", "contributor"])).optional(),
  devExperienceIn: z.array(devExperienceSchema).optional(),
  devExperience: devExperienceSchema.optional(),
  completedFoundation: z.boolean().optional(),
  requiresRole: z.boolean().optional(),
});

export const pathwayEntryRuleSchema = z.object({
  pathwayId: z.string(),
  anyOf: z.array(pathwayEntryConditionSchema).optional(),
  always: z.boolean().optional(),
});

export const catalogPathwayEntryRulesSchema = z.object({
  rules: z.array(pathwayEntryRuleSchema),
});

export const specializationOptionSchema = z.object({
  id: z.string(),
  pathwayId: z.string().optional(),
  ecosystemResourceIds: z.array(z.string()).default([]),
  fallbackDirectionId: z.string().optional(),
});

export const pathwaySpecializationChoiceSchema = z.object({
  pathwayId: z.string(),
  stepId: z.string(),
  questionId: z.string(),
  options: z.array(specializationOptionSchema),
});

export const catalogPathwaySpecializationsSchema = z.object({
  choices: z.array(pathwaySpecializationChoiceSchema),
});

export const intentDirectionMappingSchema = z.object({
  intentId: z.string(),
  directionId: z.string().nullable(),
});

export const catalogIntentDirectionSchema = z.object({
  mappings: z.array(intentDirectionMappingSchema),
});

export const catalogRoleOptionsSchema = z.object({
  contributeRole: z.record(z.object({ roleId: z.string() })).optional(),
});

export type PathwayOutcome = z.infer<typeof pathwayOutcomeSchema>;
export type PathwayCheckpoint = z.infer<typeof catalogPathwayCheckpointSchema>;
export type ChecklistPathwayCheckpoint = z.infer<
  typeof checklistPathwayCheckpointSchema
>;
export type DirectionResourceRoute = z.infer<typeof directionResourceRouteSchema>;
export type CatalogDirection = z.infer<typeof catalogDirectionSchema>;
export type MatchLevel = "high" | "medium" | "low" | "none";
export type RecommendationStatus =
  "available" | "intent_only" | "unknown" | "direction_route" | "direction_pending";

export type RecommendationMatchState =
  "strong_match" | "closest_available" | "no_direct_pathway" | "unknown";

export interface MatchedIntent {
  intentId: string;
  confidence: MatchLevel;
}

export interface UserContext {
  familiarity?: "new" | "basic" | "user" | "contributor";
  achievementIntentId?: string;
  devExperience?: "beginner" | "web2" | "blockchain" | "cardano";
  directionId?: string;
  roleId?: string;
  completedFoundation?: boolean;
  specializationTrack?: string;
}

export interface PathwayRecommendation {
  matchedIntentId: string | null;
  matchLevel: MatchLevel;
  matchState: RecommendationMatchState;
  pathwayId: string | null;
  fallbackPathwayId?: string;
  closestPathwayId?: string;
  alternativePathwayIds?: string[];
  relatedPathwayIds?: string[];
  directionId: string | null;
  roleId: string | null;
  ecosystemResourceIds: string[];
  reasonKey: string;
  status: RecommendationStatus;
  entryStepId?: string;
  recommendedPrerequisiteIds?: string[];
}

export type PublisherType = z.infer<typeof publisherTypeSchema>;
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;
export type CatalogGoal = z.infer<typeof catalogGoalSchema>;
export type CatalogResource = z.infer<typeof catalogResourceSchema>;
export type CatalogPathway = z.infer<typeof catalogPathwaySchema>;
export type CatalogStep = z.infer<typeof catalogStepSchema>;
export type LocaleGoal = z.infer<typeof localeGoalSchema>;
export type LocalePathway = z.infer<typeof localePathwaySchema>;
export type StepFrontmatter = z.infer<typeof stepFrontmatterSchema>;

export type SupportedLocale = string;

export interface LocaleResource {
  id: string;
  title: string;
  description: string;
}

export interface ResolvedStep {
  id: string;
  pathwayId: string;
  title: string;
  body: string;
  whyItMatters: string;
  action: string;
  resourceIds: string[];
  nextStepId: string | null;
}

export interface ResolvedResource extends CatalogResource {
  title: string;
  description: string;
}

export interface ResolvedGoal extends CatalogGoal {
  title: string;
  description: string;
}

export interface ResolvedPathway extends CatalogPathway {
  title: string;
  description: string;
  audience: string;
  expectedOutcome?: string;
}

export interface ResolvedPathwayChecklistItem {
  id: string;
  label: string;
}

export interface ResolvedPathwayChecklistCheckpoint {
  pathwayId: string;
  type: "checklist";
  optional: boolean;
  title: string;
  intro: string;
  continueLabel: string;
  items: ResolvedPathwayChecklistItem[];
}

export type ResolvedPathwayCheckpoint = ResolvedPathwayChecklistCheckpoint;

export interface NavigationResult {
  suggestedPathwayId: string;
  suggestedEntryStepId?: string;
  explanation?: string;
  confidence: "high" | "medium" | "low";
  citations: string[];
  nextAction: string;
  source: "deterministic" | "ai-assisted";
}

export interface Event {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  isOnline: boolean;
  organizer: string;
  sourceUrl: string;
  relatedGoalIds: string[];
  status: "upcoming" | "ongoing" | "past";
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  sourceUrl: string;
  expiresAt: string;
  type: string;
  relatedGoalIds: string[];
  status: "active" | "expired";
}

export interface EventFilter {
  goalId?: string;
  limit?: number;
}

export interface OpportunityFilter {
  goalId?: string;
  limit?: number;
}

export interface EventRepository {
  getUpcoming(filter?: EventFilter): Promise<Event[]>;
  getById(id: string): Promise<Event | null>;
}

export interface OpportunityRepository {
  getActive(filter?: OpportunityFilter): Promise<Opportunity[]>;
  getById(id: string): Promise<Opportunity | null>;
}
