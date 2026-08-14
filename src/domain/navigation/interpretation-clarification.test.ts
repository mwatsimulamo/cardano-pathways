import { describe, expect, it } from "vitest";
import { detectClarificationNeeded } from "./detect-clarification";
import { mergeClarificationAnswer } from "./merge-clarification-answer";
import { normalizeInterpretation } from "./normalize-interpretation";
import { pathwayMatcher } from "./pathway-matcher";

describe("detectClarificationNeeded", () => {
  it("requests devExperience when build intent lacks routing context", () => {
    const result = detectClarificationNeeded({
      intentId: "build",
      confidence: "medium",
    });
    expect(result.needsClarification?.questionId).toBe("devExperience");
  });

  it("requests familiarity for staking intent", () => {
    const result = detectClarificationNeeded({
      intentId: "staking",
      confidence: "high",
    });
    expect(result.needsClarification?.questionId).toBe("familiarity");
  });
});

describe("mergeClarificationAnswer", () => {
  it("routes new staker to ecosystem resources after familiarity answer", () => {
    const merged = mergeClarificationAnswer(
      { intentId: "staking", confidence: "high" },
      "familiarity",
      "new",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(merged);
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent, userContext });
    expect(rec.status).toBe("direction_route");
    expect(rec.pathwayId).toBeNull();
  });

  it("routes experienced user to stake pathway after familiarity answer", () => {
    const merged = mergeClarificationAnswer(
      { intentId: "staking", confidence: "high" },
      "familiarity",
      "user",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(merged);
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent, userContext });
    expect(rec.pathwayId).toBe("stake-ada");
  });
});
