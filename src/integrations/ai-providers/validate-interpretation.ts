import {
  interpretationResultSchema,
  type InterpretationResult,
  createFallbackInterpretation,
  createNonCardanoInterpretation,
  createProviderUnavailableInterpretation,
} from "../../../content/schemas/interpretation";

export function validateInterpretationResult(
  raw: unknown,
): InterpretationResult | null {
  const parsed = interpretationResultSchema.safeParse(raw);
  if (!parsed.success) return null;
  return parsed.data;
}

export {
  createFallbackInterpretation,
  createNonCardanoInterpretation,
  createProviderUnavailableInterpretation,
};
