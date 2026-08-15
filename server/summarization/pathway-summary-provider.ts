import type { PathwaySummaryResult } from "../../content/schemas/pathway-summary.js";
import type { PathwaySummarySource } from "./load-pathway-summary-source.js";
import { buildPathwaySummaryPrompt } from "./load-pathway-summary-source.js";

export interface PathwaySummaryProvider {
  summarize(source: PathwaySummarySource): Promise<PathwaySummaryResult>;
}

export class FixturePathwaySummaryProvider implements PathwaySummaryProvider {
  async summarize(source: PathwaySummarySource): Promise<PathwaySummaryResult> {
    return {
      overview: `${source.title} helps you progress through ${source.stepTitles.length} focused steps.`,
      youWillExplore: source.stepTitles.slice(0, 3),
      recommendedBefore: source.prerequisiteTitles[0],
    };
  }
}

export class UnconfiguredPathwaySummaryProvider implements PathwaySummaryProvider {
  async summarize(): Promise<never> {
    throw new Error("Pathway summary provider is not configured");
  }
}

export function buildPathwaySummarySystemInstruction(locale: "en" | "fr"): string {
  const language = locale === "fr" ? "French" : "English";
  return `You summarize a Cardano Pathways learning pathway for a user who has not started it yet.

Rules:
- Use ONLY the canonical pathway content provided in the user message.
- Write in ${language}.
- Do NOT invent steps, prerequisites, resources, URLs, or outcomes.
- Keep overview concise (2-3 sentences max).
- Return 3-4 short exploration bullet points based on provided step titles/focus.
- recommendedBefore must repeat a prerequisite title from the input when present, otherwise null.
- Do NOT add general Cardano knowledge outside the provided content.`;
}

export function buildPathwaySummaryUserMessage(source: PathwaySummarySource): string {
  return buildPathwaySummaryPrompt(source);
}
