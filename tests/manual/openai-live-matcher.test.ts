import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { normalizeInterpretation } from "@/domain/navigation/normalize-interpretation";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";
import type { InterpretationResult } from "../../content/schemas/interpretation";

interface LiveResult {
  locale: "en" | "fr";
  text: string;
  interpretation: InterpretationResult;
}

const resultsPath = process.env.LIVE_INTERPRET_RESULTS_PATH;
if (!resultsPath) {
  throw new Error("LIVE_INTERPRET_RESULTS_PATH is required");
}

const results = JSON.parse(readFileSync(resultsPath, "utf-8")) as LiveResult[];

describe("OpenAI live PathwayMatcher", () => {
  for (const liveResult of results) {
    it(`matches pathway for: ${liveResult.text.slice(0, 48)}…`, () => {
      console.info("\nINPUT:", liveResult.text);

      const normalized = normalizeInterpretation(liveResult.interpretation);
      console.info(
        "→ Normalized UserContext:",
        JSON.stringify(normalized.userContext, null, 2),
      );

      const recommendation = pathwayMatcher.recommend({
        locale: liveResult.locale,
        matchedIntent: normalized.matchedIntent,
        userContext: normalized.userContext,
      });
      console.info("→ PathwayMatcher result:", JSON.stringify(recommendation, null, 2));

      expect(liveResult.interpretation).not.toHaveProperty("pathwayId");
    });
  }
});
