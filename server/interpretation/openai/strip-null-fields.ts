type JsonRecord = Record<string, unknown>;

const ALLOWED_INTERPRETATION_KEYS = new Set([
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
]);

function isPlainObject(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Removes null fields and disallowed keys from OpenAI structured output before Zod validation.
 */
export function stripNullFields(raw: unknown): JsonRecord {
  if (!isPlainObject(raw)) {
    return {};
  }

  const result: JsonRecord = {};

  for (const [key, value] of Object.entries(raw)) {
    if (!ALLOWED_INTERPRETATION_KEYS.has(key)) continue;
    if (value === null || value === undefined) continue;

    if (key === "needsClarification" && isPlainObject(value)) {
      result[key] = value;
      continue;
    }

    result[key] = value;
  }

  return result;
}
