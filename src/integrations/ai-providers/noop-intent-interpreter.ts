import type { MatchLevel, SupportedLocale } from "../../../content/schemas/content";
import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { intentMatcher } from "@/domain/navigation/intent-matcher";
import { detectClarificationNeeded } from "@/domain/navigation/detect-clarification";
import type { IntentInterpreter } from "./intent-interpreter";

function toInterpretationConfidence(
  level: MatchLevel,
): InterpretationResult["confidence"] {
  return level === "none" ? "low" : level;
}

/**
 * Alias-only interpreter — useful for tests and zero-dependency fallback.
 */
export class NoOpIntentInterpreter implements IntentInterpreter {
  async interpret(
    input: string,
    locale: SupportedLocale,
  ): Promise<InterpretationResult> {
    const matched = intentMatcher.matchIntent(input, locale);
    if (!matched) {
      return { confidence: "low", ambiguous: true };
    }
    return detectClarificationNeeded({
      intentId: matched.intentId as InterpretationResult["intentId"],
      confidence: toInterpretationConfidence(matched.confidence),
    });
  }
}

export const noOpIntentInterpreter = new NoOpIntentInterpreter();
