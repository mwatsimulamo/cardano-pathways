import { describe, expect, it } from "vitest";
import { pathwayMatcher } from "./pathway-matcher";
import { resolveGuidedAnswers } from "./guided-intent-resolver";

describe("PathwayMatcher", () => {
  it("recommends explore-cardano for understand intent before foundation", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: { intentId: "understand", confidence: "high" },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("explore-cardano");
  });

  it("recommends start-building-on-cardano after foundation when choosing build", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: { directionId: "build", completedFoundation: true },
    });
    expect(rec.pathwayId).toBe("start-building-on-cardano");
    expect(rec.status).toBe("available");
    expect(rec.entryStepId).toBe("developer-landscape");
  });

  it("recommends governance pathway after foundation for govern direction", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: { directionId: "govern", completedFoundation: true },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("get-started-with-cardano-governance");
    expect(rec.entryStepId).toBe("governance-foundations");
  });

  it("returns direction_route for guided contribute content role", () => {
    const { matchedIntent, userContext } = resolveGuidedAnswers({
      familiarity: "user",
      achievement: "contribute",
      contributeRole: "content",
    });
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent, userContext });
    expect(rec.status).toBe("available");
    expect(rec.directionId).toBe("contribute");
    expect(rec.roleId).toBe("content-creator");
    expect(rec.pathwayId).toBe("create-content-for-cardano");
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

  it("recommends build pathway with web2 entry from guided devExperience", () => {
    const { matchedIntent, userContext } = resolveGuidedAnswers({
      familiarity: "contributor",
      achievement: "build",
      devExperience: "web2",
    });
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent, userContext });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("start-building-on-cardano");
    expect(rec.entryStepId).toBe("set-up-environment");
  });

  it("routes staking to use direction resources when familiarity is new", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: { intentId: "staking", confidence: "high" },
      userContext: { familiarity: "new" },
    });
    expect(rec.status).toBe("direction_route");
    expect(rec.directionId).toBe("use");
    expect(rec.ecosystemResourceIds.length).toBeGreaterThan(0);
    expect(rec.pathwayId).toBeNull();
  });

  it("recommends get-started-with-ada for use direction after foundation", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: { directionId: "use", completedFoundation: true },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("get-started-with-ada");
  });

  it("returns unknown when no intent or direction", () => {
    const rec = pathwayMatcher.recommend({ locale: "en", matchedIntent: null });
    expect(rec.status).toBe("unknown");
  });

  it("recommends stake-ada for staking intent when familiarity is user", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: { intentId: "staking", confidence: "high" },
      userContext: { familiarity: "user" },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("stake-ada");
  });

  it("recommends smart-contract-development for cardano devExperience on build direction", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: {
        directionId: "build",
        devExperience: "cardano",
        completedFoundation: true,
      },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("smart-contract-development");
    expect(rec.entryStepId).toBe("set-up-contract-environment");
  });

  it("recommends contribute OSS for developer role on contribute direction", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: {
        directionId: "contribute",
        roleId: "developer",
        completedFoundation: true,
      },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("contribute-to-cardano-open-source");
  });

  it("recommends delegate-governance-power for governance participant role", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: {
        directionId: "govern",
        roleId: "governance-participant",
        familiarity: "user",
        completedFoundation: true,
      },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("delegate-governance-power");
  });

  it("recommends create-content-for-cardano for create direction", () => {
    const rec = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent: null,
      userContext: { directionId: "create", completedFoundation: true },
    });
    expect(rec.status).toBe("available");
    expect(rec.pathwayId).toBe("create-content-for-cardano");
  });
});
