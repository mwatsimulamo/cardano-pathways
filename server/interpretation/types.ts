import { z } from "zod";
import { NATURAL_LANGUAGE_INPUT_MAX_LENGTH } from "../../content/schemas/interpretation.js";

export const SUPPORTED_INTERPRET_LOCALES = ["en", "fr"] as const;
export type InterpretApiLocale = (typeof SUPPORTED_INTERPRET_LOCALES)[number];

export const interpretApiRequestSchema = z.object({
  text: z.string().trim().min(1).max(NATURAL_LANGUAGE_INPUT_MAX_LENGTH),
  locale: z.enum(SUPPORTED_INTERPRET_LOCALES),
});

export type InterpretApiRequest = z.infer<typeof interpretApiRequestSchema>;

export type InterpretApiErrorCode =
  | "method_not_allowed"
  | "invalid_request"
  | "unsupported_locale"
  | "provider_unavailable"
  | "provider_timeout"
  | "validation_failed"
  | "internal_error";

export interface InterpretApiErrorBody {
  error: InterpretApiErrorCode;
}

export const INTERPRETATION_REQUEST_TIMEOUT_MS = 12_000;

/** Maximum raw JSON body size for /api/interpret (abuse protection). */
export const INTERPRETATION_MAX_BODY_BYTES = 2_048;

export const INTERPRET_PROVIDER_ENV = "INTERPRET_PROVIDER";

export function resolveInterpretApiLocale(locale: string): InterpretApiLocale {
  const base = locale.split("-")[0]?.toLowerCase();
  return base === "fr" ? "fr" : "en";
}
