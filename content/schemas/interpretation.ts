import { z } from "zod";

export const discoveryIntentIds = [
  "understand",
  "wallets",
  "staking",
  "build",
  "governance",
  "infrastructure",
  "contribute",
  "unsure",
] as const;

export const directionIds = [
  "learn",
  "use",
  "build",
  "govern",
  "create",
  "run",
  "contribute",
  "connect",
] as const;

export const familiarityValues = ["new", "basic", "user", "contributor"] as const;

export const devExperienceValues = [
  "beginner",
  "web2",
  "blockchain",
  "cardano",
] as const;

export const roleIds = [
  "developer",
  "content-creator",
  "educator",
  "translator",
  "community-organizer",
  "governance-participant",
  "open-source-contributor",
] as const;

export const specializationTracks = [
  "stake",
  "smart-contracts",
  "open-source",
  "delegate",
  "content",
  "dapp",
] as const;

export const clarificationQuestionIds = [
  "familiarity",
  "achievement",
  "devExperience",
  "contributeRole",
] as const;

export const interpretationConfidenceSchema = z.enum(["high", "medium", "low"]);

export const interpretationResultSchema = z
  .object({
    intentId: z.enum(discoveryIntentIds).optional(),
    directionId: z.enum(directionIds).optional(),
    familiarity: z.enum(familiarityValues).optional(),
    roleId: z.enum(roleIds).optional(),
    devExperience: z.enum(devExperienceValues).optional(),
    specializationTrack: z.enum(specializationTracks).optional(),
    confidence: interpretationConfidenceSchema,
    needsClarification: z
      .object({
        questionId: z.enum(clarificationQuestionIds),
      })
      .optional(),
    nonCardano: z.boolean().optional(),
    ambiguous: z.boolean().optional(),
    providerUnavailable: z.boolean().optional(),
  })
  .strict();

export type InterpretationResult = z.infer<typeof interpretationResultSchema>;
export type ClarificationQuestionId = (typeof clarificationQuestionIds)[number];
export type DiscoveryIntentId = (typeof discoveryIntentIds)[number];
export type DirectionId = (typeof directionIds)[number];

export const NATURAL_LANGUAGE_INPUT_MAX_LENGTH = 500;

export function createFallbackInterpretation(): InterpretationResult {
  return { confidence: "low", ambiguous: true };
}

export function createNonCardanoInterpretation(): InterpretationResult {
  return { confidence: "low", nonCardano: true };
}

export function createProviderUnavailableInterpretation(): InterpretationResult {
  return { confidence: "low", ambiguous: true, providerUnavailable: true };
}
