import {
  clarificationQuestionIds,
  devExperienceValues,
  directionIds,
  discoveryIntentIds,
  familiarityValues,
  roleIds,
  specializationTracks,
} from "../../../content/schemas/interpretation.js";

function nullableEnum(values: readonly string[]) {
  return {
    anyOf: [{ type: "string", enum: [...values] }, { type: "null" }],
  };
}

function nullableBoolean() {
  return {
    anyOf: [{ type: "boolean" }, { type: "null" }],
  };
}

/**
 * OpenAI Structured Output schema for interpretation.
 * Excludes pathwayId, resource IDs, URLs, and providerUnavailable.
 * All keys are required; unset fields use null (stripped before Zod validation).
 */
export const INTERPRETATION_JSON_SCHEMA = {
  type: "object",
  properties: {
    confidence: {
      type: "string",
      enum: ["high", "medium", "low"],
    },
    intentId: nullableEnum(discoveryIntentIds),
    directionId: nullableEnum(directionIds),
    familiarity: nullableEnum(familiarityValues),
    roleId: nullableEnum(roleIds),
    devExperience: nullableEnum(devExperienceValues),
    specializationTrack: nullableEnum(specializationTracks),
    needsClarification: {
      anyOf: [
        {
          type: "object",
          properties: {
            questionId: {
              type: "string",
              enum: [...clarificationQuestionIds],
            },
          },
          required: ["questionId"],
          additionalProperties: false,
        },
        { type: "null" },
      ],
    },
    nonCardano: nullableBoolean(),
    ambiguous: nullableBoolean(),
  },
  required: [
    "confidence",
    "intentId",
    "directionId",
    "familiarity",
    "roleId",
    "devExperience",
    "specializationTrack",
    "needsClarification",
    "nonCardano",
    "ambiguous",
  ],
  additionalProperties: false,
} as const;
