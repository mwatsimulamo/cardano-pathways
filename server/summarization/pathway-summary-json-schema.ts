export const PATHWAY_SUMMARY_JSON_SCHEMA = {
  type: "object",
  properties: {
    overview: { type: "string" },
    youWillExplore: {
      type: "array",
      items: { type: "string" },
      minItems: 1,
      maxItems: 4,
    },
    recommendedBefore: {
      anyOf: [{ type: "string" }, { type: "null" }],
    },
  },
  required: ["overview", "youWillExplore", "recommendedBefore"],
  additionalProperties: false,
} as const;
