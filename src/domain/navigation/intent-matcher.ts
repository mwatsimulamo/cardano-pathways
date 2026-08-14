import type {
  MatchLevel,
  MatchedIntent,
  SupportedLocale,
} from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";

export function normalizeIntentInput(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/['']/g, " ")
    .replace(/\s+/g, " ");
}

export class IntentMatcher {
  matchIntent(input: string, locale: SupportedLocale): MatchedIntent | null {
    const normalized = normalizeIntentInput(input);
    if (!normalized) return null;

    const aliases = contentRepository.getIntentAliases(locale);
    let best: MatchedIntent | null = null;

    for (const [intentId, phrases] of Object.entries(aliases)) {
      for (const phrase of phrases) {
        const normalizedPhrase = normalizeIntentInput(phrase);
        if (!normalizedPhrase) continue;

        if (normalized === normalizedPhrase || normalized.includes(normalizedPhrase)) {
          const confidence: MatchLevel =
            normalized === normalizedPhrase ? "high" : "medium";
          if (!best || confidence === "high") {
            best = { intentId, confidence };
            if (confidence === "high") return best;
          }
        }
      }
    }

    return best;
  }
}

export const intentMatcher = new IntentMatcher();
