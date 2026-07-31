import { describe, expect, it } from "vitest";
import { intentMatcher, normalizeIntentInput } from "./intent-matcher";
import { pathwayMatcher } from "./pathway-matcher";
import { resolveGuidedAnswers } from "./guided-intent-resolver";

describe("normalizeIntentInput", () => {
  it("lowercases and collapses whitespace", () => {
    expect(normalizeIntentInput("  Learn   Cardano  ")).toBe("learn cardano");
  });
});

describe("IntentMatcher", () => {
  it("matches understand intent in English", () => {
    const result = intentMatcher.matchIntent("I want to understand Cardano", "en");
    expect(result?.intentId).toBe("understand");
  });

  it("matches staking intent in English", () => {
    const result = intentMatcher.matchIntent("I want to stake ADA", "en");
    expect(result?.intentId).toBe("staking");
  });

  it("matches understand intent in French", () => {
    const result = intentMatcher.matchIntent("je veux comprendre cardano", "fr");
    expect(result?.intentId).toBe("understand");
  });

  it("returns null for unknown input", () => {
    expect(intentMatcher.matchIntent("xyz random query", "en")).toBeNull();
  });
});

describe("PathwayMatcher", () => {
  it("recommends explore-cardano for understand intent before foundation", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: { intentId: "understand", confidence: "high" },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("explore-cardano");
  });

  it("does not recommend explore-cardano after foundation when choosing build", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: { directionId: "build", completedFoundation: true },
    });
    expect(rec.pathwayId).not.toBe("explore-cardano");
    expect(rec.status).toBe("direction_route");
    expect(rec.ecosystemResourceIds.length).toBeGreaterThan(0);
  });

  it("returns direction_route for govern after foundation", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: { directionId: "govern", completedFoundation: true },
    });
    expect(rec.status).toBe("direction_route");
    expect(rec.ecosystemResourceIds.length).toBeGreaterThan(0);
    expect(rec.ecosystemResourceIds[0]).toBe("devportal-governance-model");
  });

  it("returns direction_route for guided contribute content role", () => {
    const { matchedIntent, userContext } = resolveGuidedAnswers({
      familiarity: "user",
      achievement: "contribute",
      contributeRole: "content",
    });
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent, userContext });
    expect(rec.status).toBe("direction_route");
    expect(rec.directionId).toBe("contribute");
    expect(rec.roleId).toBe("content-creator");
    expect(rec.ecosystemResourceIds.length).toBeGreaterThan(0);
  });

  it("returns direction_pending for contribute educator role", () => {
    const { matchedIntent, userContext } = resolveGuidedAnswers({
      familiarity: "user",
      achievement: "contribute",
      contributeRole: "education",
    });
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent, userContext });
    expect(rec.status).toBe("direction_pending");
    expect(rec.roleId).toBe("educator");
  });

  it("uses build web2 route from guided devExperience", () => {
    const { matchedIntent, userContext } = resolveGuidedAnswers({
      familiarity: "contributor",
      achievement: "build",
      devExperience: "web2",
    });
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent, userContext });
    expect(rec.status).toBe("direction_route");
    expect(rec.ecosystemResourceIds[1]).toBe("devportal-get-started");
  });

  it("routes staking to use direction resources when not on foundation pathway", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: { intentId: "staking", confidence: "high" },
    });
    expect(rec.status).toBe("direction_route");
    expect(rec.directionId).toBe("use");
    expect(rec.ecosystemResourceIds.length).toBeGreaterThan(0);
    expect(rec.pathwayId).toBeNull();
  });

  it("returns unknown when no intent or direction", () => {
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent: null });
    expect(rec.status).toBe("unknown");
  });
});

describe("resolveGuidedAnswers", () => {
  it("maps achievement to intent id", () => {
    const { matchedIntent } = resolveGuidedAnswers({
      familiarity: "new",
      achievement: "build",
      devExperience: "beginner",
    });
    expect(matchedIntent.intentId).toBe("build");
  });

  it("resolves contribute role to roleId", () => {
    const { userContext } = resolveGuidedAnswers({
      familiarity: "user",
      achievement: "contribute",
      contributeRole: "content",
    });
    expect(userContext.roleId).toBe("content-creator");
    expect(userContext.directionId).toBe("contribute");
  });
});
