import { beforeEach, describe, expect, it } from "vitest";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";
import {
  mergeGuidedUserContext,
  saveUserContext,
} from "@/domain/navigation/user-context-session";
import {
  resolveGuidedAnswers,
  type GuidedAnswers,
} from "@/domain/navigation/guided-intent-resolver";
import { getRecommendationExplanationKey } from "@/domain/navigation/get-recommendation-explanation-key";
import type { PathwayRecommendation, UserContext } from "../../content/schemas/content";

function recommendFromGuided(
  answers: GuidedAnswers,
  options?: { staleSession?: UserContext },
): { userContext: UserContext; recommendation: PathwayRecommendation } {
  if (options?.staleSession) {
    saveUserContext(options.staleSession);
  } else {
    saveUserContext({});
  }

  const { matchedIntent, userContext: guidedContext } = resolveGuidedAnswers(answers);
  const userContext = mergeGuidedUserContext(guidedContext);
  const recommendation = pathwayMatcher.recommend({
    locale: "en",
    matchedIntent,
    userContext,
  });

  return { userContext, recommendation };
}

function altId(recommendation: PathwayRecommendation): string | undefined {
  return recommendation.alternativePathwayIds?.[0];
}

describe("Guided Finder recommendation pipeline", () => {
  beforeEach(() => {
    saveUserContext({});
  });

  it("1. ADA user + wants staking → Stake ADA, not Start Building", () => {
    const { userContext, recommendation } = recommendFromGuided({
      familiarity: "user",
      achievement: "staking",
    });

    expect(userContext.achievementIntentId).toBe("staking");
    expect(userContext.directionId).toBe("use");
    expect(recommendation.pathwayId).toBe("stake-ada");
    expect(recommendation.pathwayId).not.toBe("start-building-on-cardano");
    expect(altId(recommendation)).toBe("get-started-with-ada");

    const explanationKey = getRecommendationExplanationKey(recommendation, userContext);
    expect(explanationKey).toBe("discovery.recommendation.explanation.stakePathway");
  });

  it("2. Web2 developer + wants to build → Start Building on Cardano", () => {
    const { userContext, recommendation } = recommendFromGuided({
      familiarity: "contributor",
      achievement: "build",
      devExperience: "web2",
    });

    expect(recommendation.pathwayId).toBe("start-building-on-cardano");
    expect(altId(recommendation)).toBeUndefined();

    const explanationKey = getRecommendationExplanationKey(recommendation, userContext);
    expect(explanationKey).toBe(
      "discovery.recommendation.explanation.buildWeb2Pathway",
    );
  });

  it("3. Cardano developer + build → Smart Contract Development", () => {
    const { userContext, recommendation } = recommendFromGuided({
      familiarity: "contributor",
      achievement: "build",
      devExperience: "cardano",
    });

    expect(recommendation.pathwayId).toBe("smart-contract-development");
    expect(altId(recommendation)).toBe("start-building-on-cardano");

    const explanationKey = getRecommendationExplanationKey(recommendation, userContext);
    expect(explanationKey).toBe(
      "discovery.recommendation.explanation.smartContractsPathway",
    );
  });

  it("4. Governance beginner → Get Started with Cardano Governance", () => {
    const { recommendation } = recommendFromGuided({
      familiarity: "new",
      achievement: "governance",
    });

    expect(recommendation.pathwayId).toBe("get-started-with-cardano-governance");
    expect(altId(recommendation)).toBeUndefined();
  });

  it("5. Governance experienced user → Delegate Governance Power", () => {
    const { recommendation } = recommendFromGuided({
      familiarity: "user",
      achievement: "governance",
    });

    expect(recommendation.pathwayId).toBe("delegate-governance-power");
    expect(altId(recommendation)).toBe("get-started-with-cardano-governance");
  });

  it("6. Content creator + contribute → Create Content for Cardano", () => {
    const { recommendation } = recommendFromGuided({
      familiarity: "user",
      achievement: "contribute",
      contributeRole: "content",
    });

    expect(recommendation.pathwayId).toBe("create-content-for-cardano");
    expect(altId(recommendation)).toBeUndefined();
  });

  it("7. Open-source developer + contribute → Contribute to Cardano Open Source", () => {
    const { recommendation } = recommendFromGuided({
      familiarity: "contributor",
      achievement: "contribute",
      contributeRole: "development",
    });

    expect(recommendation.pathwayId).toBe("contribute-to-cardano-open-source");
    expect(altId(recommendation)).toBeUndefined();
  });

  it("8. Unsure user → Explore Cardano foundation pathway", () => {
    const { recommendation } = recommendFromGuided({
      familiarity: "basic",
      achievement: "unsure",
    });

    expect(recommendation.pathwayId).toBe("explore-cardano");
    expect(altId(recommendation)).toBeUndefined();
  });

  it("ignores stale specializationTrack from a previous session", () => {
    const { recommendation } = recommendFromGuided(
      {
        familiarity: "user",
        achievement: "staking",
      },
      {
        staleSession: {
          specializationTrack: "dapp",
          achievementIntentId: "build",
          directionId: "build",
          devExperience: "web2",
        },
      },
    );

    expect(recommendation.pathwayId).toBe("stake-ada");
    expect(recommendation.pathwayId).not.toBe("start-building-on-cardano");

    const explanationKey = getRecommendationExplanationKey(
      recommendation,
      mergeGuidedUserContext(
        resolveGuidedAnswers({
          familiarity: "user",
          achievement: "staking",
        }).userContext,
      ),
    );
    expect(explanationKey).toBe("discovery.recommendation.explanation.stakePathway");
  });

  it("does not show unrelated always-true pathways as alternatives", () => {
    const { recommendation } = recommendFromGuided({
      familiarity: "user",
      achievement: "staking",
    });

    expect(recommendation.alternativePathwayIds ?? []).not.toContain(
      "start-building-on-cardano",
    );
  });
});
