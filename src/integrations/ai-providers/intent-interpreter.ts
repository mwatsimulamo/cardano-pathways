import type { MatchedIntent, NavigationResult, SupportedLocale } from "../../../content/schemas/content";
import { intentMatcher } from "@/domain/navigation/intent-matcher";

export interface IntentInterpreter {
  interpretIntent(input: string, locale: SupportedLocale): Promise<MatchedIntent | null>;
  enhanceNavigation(input: string, base: NavigationResult): Promise<NavigationResult>;
}

/**
 * Sprint 2: delegates to deterministic catalog matchers. Sprint 3+ may plug an LLM here.
 */
export class NoOpIntentInterpreter implements IntentInterpreter {
  async interpretIntent(input: string, locale: SupportedLocale): Promise<MatchedIntent | null> {
    return intentMatcher.matchIntent(input, locale);
  }

  async enhanceNavigation(_input: string, base: NavigationResult): Promise<NavigationResult> {
    return base;
  }
}

export const intentInterpreter = new NoOpIntentInterpreter();
