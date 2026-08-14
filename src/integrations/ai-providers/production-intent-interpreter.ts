import type { MatchLevel, SupportedLocale } from "../../../content/schemas/content";
import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { createProviderUnavailableInterpretation } from "../../../content/schemas/interpretation";
import { intentMatcher } from "@/domain/navigation/intent-matcher";
import { detectClarificationNeeded } from "@/domain/navigation/detect-clarification";
import type { IntentInterpreter } from "./intent-interpreter";
import {
  HttpIntentInterpreter,
  HttpInterpretationError,
} from "./http-intent-interpreter";
import { logInterpretationDiagnostic } from "./interpretation-diagnostics";

function toInterpretationConfidence(
  level: MatchLevel,
): InterpretationResult["confidence"] {
  return level === "none" ? "low" : level;
}

function aliasToInterpretation(
  intentId: string,
  confidence: MatchLevel,
): InterpretationResult {
  return detectClarificationNeeded({
    intentId: intentId as InterpretationResult["intentId"],
    confidence: toInterpretationConfidence(confidence),
  });
}

function isConfidentAliasMatch(confidence: MatchLevel): boolean {
  return confidence === "high";
}

/**
 * Production interpreter:
 * 1. High-confidence deterministic alias matching
 * 2. HTTP /api/interpret when alias is insufficient
 * 3. Explicit fallback when HTTP is unavailable (never mock regex as fake AI)
 */
export class ProductionIntentInterpreter implements IntentInterpreter {
  constructor(
    private readonly http: HttpIntentInterpreter = new HttpIntentInterpreter(),
  ) {}

  async interpret(
    input: string,
    locale: SupportedLocale,
  ): Promise<InterpretationResult> {
    logInterpretationDiagnostic("interpretation_started");

    const aliasMatch = intentMatcher.matchIntent(input, locale);
    if (aliasMatch && isConfidentAliasMatch(aliasMatch.confidence)) {
      logInterpretationDiagnostic("interpretation_succeeded", {
        source: "deterministic",
      });
      return aliasToInterpretation(aliasMatch.intentId, aliasMatch.confidence);
    }

    try {
      const result = await this.http.interpret(input, locale);
      logInterpretationDiagnostic("interpretation_succeeded", { source: "http" });
      return result;
    } catch (error) {
      const reason =
        error instanceof HttpInterpretationError ? error.code : "network_error";
      logInterpretationDiagnostic("interpretation_failed", { source: "http", reason });
      logInterpretationDiagnostic("fallback_activated", { reason });
      return createProviderUnavailableInterpretation();
    }
  }
}

export const productionIntentInterpreter = new ProductionIntentInterpreter();
