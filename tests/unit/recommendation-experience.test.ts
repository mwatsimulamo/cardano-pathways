import { describe, expect, it } from "vitest";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";
import { normalizeInterpretation } from "@/domain/navigation/normalize-interpretation";
import type { InterpretationResult } from "../../content/schemas/interpretation";
import type { PathwayRecommendation } from "../../content/schemas/content";
import { getRecommendationExplanationKey } from "@/domain/navigation/get-recommendation-explanation-key";

function interpret(input: Partial<InterpretationResult>): PathwayRecommendation {
  const result: InterpretationResult = {
    confidence: "high",
    ambiguous: false,
    nonCardano: false,
    ...input,
  };
  const { matchedIntent, userContext } = normalizeInterpretation(result);
  return pathwayMatcher.recommend({
    locale: "en",
    matchedIntent,
    userContext,
  });
}

describe("recommendation experience", () => {
  it("returns strong match for generic build intent without completed foundation", () => {
    const rec = interpret({
      intentId: "build",
      directionId: "build",
      familiarity: "new",
    });
    expect(rec.matchState).toBe("strong_match");
    expect(rec.pathwayId).toBe("start-building-on-cardano");
    expect(rec.closestPathwayId).toBeUndefined();
    expect(rec.status).toBe("available");
  });

  it("returns strong match for React build intent", () => {
    const rec = interpret({
      intentId: "build",
      directionId: "build",
      devExperience: "web2",
      roleId: "developer",
      familiarity: "basic",
    });
    expect(rec.matchState).toBe("strong_match");
    expect(rec.pathwayId).toBe("start-building-on-cardano");
  });

  it("includes at most one alternative pathway when a second candidate is relevant", () => {
    const rec = interpret({
      intentId: "build",
      directionId: "build",
      devExperience: "cardano",
      specializationTrack: "smart-contracts",
      familiarity: "contributor",
    });
    expect(rec.matchState).toBe("strong_match");
    expect(rec.pathwayId).toBe("smart-contract-development");
    expect(rec.alternativePathwayIds?.length ?? 0).toBeLessThanOrEqual(1);
  });

  it("returns no direct pathway with resources for SPO/infrastructure goals", () => {
    const rec = interpret({
      intentId: "infrastructure",
      directionId: "run",
      specializationTrack: "stake",
    });
    expect(rec.matchState).toBe("no_direct_pathway");
    expect(rec.pathwayId).toBeNull();
    expect(rec.ecosystemResourceIds.length).toBeGreaterThan(0);
    expect(rec.closestPathwayId).toBe("explore-cardano");
  });

  it("does not invent pathway IDs", () => {
    const rec = interpret({
      intentId: "infrastructure",
      directionId: "run",
    });
    expect(rec.pathwayId).toBeNull();
    if (rec.closestPathwayId) {
      expect(rec.closestPathwayId).not.toMatch(/spo|stake-pool-operator/i);
    }
  });

  it("returns closest available when only fallback exists for intent", () => {
    const rec = interpret({
      intentId: "contribute",
      directionId: "create",
      roleId: "content-creator",
      specializationTrack: "content",
      familiarity: "basic",
    });
    expect(rec.matchState).toBe("strong_match");
    expect(rec.pathwayId).toBe("create-content-for-cardano");
  });

  it("uses localized explanation keys from structured context", () => {
    const rec = interpret({
      intentId: "build",
      directionId: "build",
      devExperience: "web2",
      familiarity: "basic",
    });
    const key = getRecommendationExplanationKey(rec, {
      devExperience: "web2",
      achievementIntentId: "build",
      directionId: "build",
    });
    expect(key).toBe("discovery.recommendation.explanation.buildWeb2Pathway");
  });
});
