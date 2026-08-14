import type { SupportedLocale } from "../../../content/schemas/content";
import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { intentMatcher } from "@/domain/navigation/intent-matcher";
import { detectClarificationNeeded } from "@/domain/navigation/detect-clarification";
import type { IntentInterpreter } from "./intent-interpreter";
import { mockIntentInterpreter } from "./mock-intent-interpreter";
import {
  createFallbackInterpretation,
  validateInterpretationResult,
} from "./validate-interpretation";

function aliasToInterpretation(
  intentId: string,
  confidence: InterpretationResult["confidence"],
): InterpretationResult {
  return detectClarificationNeeded({
    intentId: intentId as InterpretationResult["intentId"],
    confidence,
  });
}

/**
 * Test helper: fixture patterns first, then alias matching.
 * NOT used in production Discovery.
 */
export class HybridIntentInterpreter implements IntentInterpreter {
  constructor(private readonly mock = mockIntentInterpreter) {}

  async interpret(
    input: string,
    locale: SupportedLocale,
  ): Promise<InterpretationResult> {
    const mockResult = await this.mock.interpret(input, locale);
    const validatedMock = validateInterpretationResult(mockResult);

    if (
      validatedMock &&
      !validatedMock.ambiguous &&
      hasActionableSignal(validatedMock)
    ) {
      return validatedMock;
    }

    if (validatedMock?.nonCardano || validatedMock?.needsClarification) {
      return validatedMock;
    }

    const aliasMatch = intentMatcher.matchIntent(input, locale);
    if (aliasMatch) {
      return aliasToInterpretation(
        aliasMatch.intentId,
        aliasMatch.confidence === "none" ? "low" : aliasMatch.confidence,
      );
    }

    if (validatedMock && validatedMock.confidence !== "low") {
      return validatedMock;
    }

    return createFallbackInterpretation();
  }
}

function hasActionableSignal(result: InterpretationResult): boolean {
  return Boolean(
    result.intentId ||
    result.directionId ||
    result.roleId ||
    result.devExperience ||
    result.specializationTrack ||
    result.nonCardano ||
    result.needsClarification,
  );
}

export const hybridIntentInterpreter = new HybridIntentInterpreter();
