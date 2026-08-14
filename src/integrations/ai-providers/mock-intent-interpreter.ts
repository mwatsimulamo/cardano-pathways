import type { SupportedLocale } from "../../../content/schemas/content";
import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { interpretWithFixtures } from "../../../server/interpretation/fixture-interpreter";
import type { IntentInterpreter } from "./intent-interpreter";

/**
 * Test/dev-only interpreter backed by deterministic fixture patterns.
 * Not used in production Discovery.
 */
export class MockIntentInterpreter implements IntentInterpreter {
  async interpret(
    input: string,
    locale: SupportedLocale,
  ): Promise<InterpretationResult> {
    return interpretWithFixtures(input, locale as "en" | "fr");
  }
}

export const mockIntentInterpreter = new MockIntentInterpreter();
