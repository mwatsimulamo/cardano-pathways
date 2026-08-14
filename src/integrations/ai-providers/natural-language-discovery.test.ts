import { describe, expect, it } from "vitest";
import { mockIntentInterpreter } from "./mock-intent-interpreter";
import { hybridIntentInterpreter } from "./hybrid-intent-interpreter";
import { normalizeInterpretation } from "@/domain/navigation/normalize-interpretation";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";

async function recommendFromNaturalLanguage(input: string, locale: "en" | "fr" = "en") {
  const interpretation = await hybridIntentInterpreter.interpret(input, locale);
  if (
    interpretation.needsClarification ||
    interpretation.nonCardano ||
    interpretation.ambiguous
  ) {
    return { interpretation, recommendation: null };
  }
  const { matchedIntent, userContext } = normalizeInterpretation(interpretation);
  return {
    interpretation,
    recommendation: pathwayMatcher.recommend({ locale, matchedIntent, userContext }),
  };
}

describe("MockIntentInterpreter scenarios", () => {
  it("A: React developer → build + web2", async () => {
    const result = await mockIntentInterpreter.interpret(
      "I'm a React developer and want to start building on Cardano.",
      "en",
    );
    expect(result.directionId).toBe("build");
    expect(result.devExperience).toBe("web2");
  });

  it("B: Cardano dev smart contracts → specialization track", async () => {
    const result = await mockIntentInterpreter.interpret(
      "I already build Cardano applications and want to learn more about validators and smart contracts.",
      "en",
    );
    expect(result.devExperience).toBe("cardano");
    expect(result.specializationTrack).toBe("smart-contracts");
  });

  it("D: French governance input", async () => {
    const result = await mockIntentInterpreter.interpret(
      "Je veux participer à la gouvernance Cardano.",
      "fr",
    );
    expect(result.directionId).toBe("govern");
  });

  it("E: French content creator", async () => {
    const result = await mockIntentInterpreter.interpret(
      "Je crée des vidéos éducatives et je voudrais contribuer à Cardano.",
      "fr",
    );
    expect(result.roleId).toBe("content-creator");
  });

  it("F: ambiguous goal asks for achievement clarification", async () => {
    const result = await mockIntentInterpreter.interpret(
      "I don't know what I want to do yet.",
      "en",
    );
    expect(result.needsClarification?.questionId).toBe("achievement");
  });

  it("G: SPO maps to infrastructure/run without inventing a pathway", async () => {
    const { recommendation } = await recommendFromNaturalLanguage(
      "I want to become an SPO.",
      "en",
    );
    expect(recommendation?.pathwayId).toBeNull();
    expect(recommendation?.directionId).toBe("run");
  });

  it("H: non-Cardano request is flagged", async () => {
    const result = await mockIntentInterpreter.interpret("Book me a flight.", "en");
    expect(result.nonCardano).toBe(true);
  });
});

describe("HybridIntentInterpreter → PathwayMatcher", () => {
  it("A: recommends Start Building on Cardano for Web2 build context", async () => {
    const interpretation = await hybridIntentInterpreter.interpret(
      "I work with React and TypeScript and want to start developing on Cardano.",
      "en",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(interpretation);
    const recommendation = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent,
      userContext: { ...userContext, completedFoundation: true },
    });
    expect(recommendation.pathwayId).toBe("start-building-on-cardano");
    expect(recommendation.entryStepId).toBe("set-up-environment");
  });

  it("B: recommends Smart Contract Development for experienced Cardano dev", async () => {
    const interpretation = await hybridIntentInterpreter.interpret(
      "I already develop on Cardano and want to learn smart contracts.",
      "en",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(interpretation);
    const recommendation = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent,
      userContext: { ...userContext, completedFoundation: true },
    });
    expect(recommendation.pathwayId).toBe("smart-contract-development");
  });

  it("C: wallet holder staking routes to Stake ADA when foundation is complete", async () => {
    const interpretation = await hybridIntentInterpreter.interpret(
      "I have ADA in my wallet and want to understand how staking works.",
      "en",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(interpretation);
    const recommendation = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent,
      userContext: { ...userContext, completedFoundation: true },
    });
    expect(recommendation.pathwayId).toBe("stake-ada");
  });

  it("D: French governance routes to delegate pathway for experienced users after foundation", async () => {
    const interpretation = await hybridIntentInterpreter.interpret(
      "J'utilise Cardano et je veux participer à la gouvernance.",
      "fr",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(interpretation);
    const recommendation = pathwayMatcher.recommend({
      locale: "fr",
      matchedIntent,
      userContext: { ...userContext, completedFoundation: true },
    });
    expect(recommendation.pathwayId).toBe("delegate-governance-power");
  });

  it("E: content creator routes to create-content-for-cardano", async () => {
    const interpretation = await hybridIntentInterpreter.interpret(
      "I create educational videos and would like to start making useful Cardano content.",
      "en",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(interpretation);
    const recommendation = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent,
      userContext: { ...userContext, completedFoundation: true },
    });
    expect(recommendation.pathwayId).toBe("create-content-for-cardano");
  });

  it("still supports alias matching for legacy phrases", async () => {
    const { recommendation } = await recommendFromNaturalLanguage(
      "I want to understand Cardano",
      "en",
    );
    expect(recommendation?.pathwayId).toBe("explore-cardano");
  });
});

describe("clarification for staking alias", () => {
  it("asks familiarity before recommending stake pathway from short alias", async () => {
    const result = await hybridIntentInterpreter.interpret("stake ada", "en");
    expect(result.needsClarification?.questionId).toBe("familiarity");
  });
});
