import { describe, expect, it } from "vitest";
import { contentRepository } from "@/integrations/git-content/loader";

describe("GitContentRepository", () => {
  it("loads published goals in English", () => {
    const goals = contentRepository.getGoals("en");
    expect(goals.length).toBeGreaterThan(0);
    expect(goals[0]?.title).toBeTruthy();
  });

  it("loads explore-cardano pathway with five steps", () => {
    const pathway = contentRepository.getPathway("explore-cardano", "en");
    expect(pathway).toBeDefined();
    expect(pathway?.stepOrder).toHaveLength(5);

    const steps = contentRepository.getPathwaySteps("explore-cardano", "en");
    expect(steps).toHaveLength(5);
    expect(steps[0]?.title).toBe("What is Cardano?");
  });

  it("loads French translations for explore-cardano", () => {
    const steps = contentRepository.getPathwaySteps("explore-cardano", "fr");
    expect(steps[0]?.title).toBe("Qu'est-ce que Cardano ?");
  });

  it("loads resources with verified review status and real URLs", () => {
    const resources = contentRepository.getResources("en");
    expect(resources.length).toBeGreaterThan(0);
    for (const resource of resources) {
      expect(resource.url).toMatch(/^https:\/\//);
      expect(resource.publisher).toBeTruthy();
      expect(resource.reviewStatus).toBe("verified-by-maintainers");
    }
  });

  it("loads discovery intents and staking maps to get-started-with-ada", () => {
    const intents = contentRepository.getDiscoveryIntents();
    expect(intents.map((i) => i.id)).toContain("staking");

    const mapping = contentRepository
      .getIntentPathwayMap()
      .find((m) => m.intentId === "staking");
    expect(mapping?.pathwayIds).toContain("get-started-with-ada");
    expect(mapping?.fallbackPathwayId).toBe("explore-cardano");
  });

  it("loads EN aliases for understand intent", () => {
    const aliases = contentRepository.getIntentAliases("en");
    expect(aliases.understand?.length).toBeGreaterThan(0);
  });

  it("assigns step-specific resources for explore-cardano", () => {
    const whatIs = contentRepository.getStep(
      "explore-cardano",
      "what-is-cardano",
      "en",
    );
    const howWorks = contentRepository.getStep(
      "explore-cardano",
      "how-cardano-works",
      "en",
    );
    expect(whatIs?.resourceIds).toEqual(["cardano-org-what-is", "cardano-org-learn"]);
    expect(howWorks?.resourceIds).toEqual([
      "cardano-org-how-it-works",
      "cardano-org-ouroboros",
    ]);
    expect(whatIs?.resourceIds).not.toEqual(howWorks?.resourceIds);
  });

  it("resolves step resources from the shared catalog in order", () => {
    const step = contentRepository.getStep("explore-cardano", "what-is-cardano", "en");
    const resources = contentRepository.getResourcesByIds(step!.resourceIds, "en");
    expect(resources).toHaveLength(2);
    expect(resources[0]?.id).toBe("cardano-org-what-is");
    expect(resources[0]?.title).toBe("What is Cardano?");
    expect(resources[0]?.url).toMatch(/^https:\/\//);
  });

  it("reuses a catalog resource across multiple steps", () => {
    const resourceId = "devportal-smart-contracts-overview";
    const steps = contentRepository.getPathwaySteps("smart-contract-development", "en");
    const usingSteps = steps.filter((step) => step.resourceIds.includes(resourceId));
    expect(usingSteps.length).toBeGreaterThan(1);
    const ids = new Set(contentRepository.getResources("en").map((r) => r.id));
    expect(ids.has(resourceId)).toBe(true);
  });

  it("loads localized resource titles in French", () => {
    const step = contentRepository.getStep("explore-cardano", "wallets-and-ada", "fr");
    const resources = contentRepository.getResourcesByIds(step!.resourceIds, "fr");
    expect(resources[0]?.title).toMatch(/portefeuille|Cardano/i);
  });

  it("loads eight ecosystem directions with unique ids", () => {
    const directions = contentRepository.getDirections();
    const ids = directions.map((direction) => direction.id);
    expect(ids).toHaveLength(8);
    expect(new Set(ids).size).toBe(8);
  });

  it("resolves direction resources for use and govern", () => {
    expect(contentRepository.resolveDirectionResourceIds("use").length).toBeGreaterThan(
      0,
    );
    expect(
      contentRepository.resolveDirectionResourceIds("govern").length,
    ).toBeGreaterThan(0);
  });

  it("resolves build general route as ecosystem fallback", () => {
    const build = contentRepository.resolveDirectionResourceIds("build");
    expect(build.length).toBeGreaterThan(0);
    expect(build).toContain("devportal-get-started");
    const web2 = contentRepository.resolveDirectionResourceIds(
      "build",
      undefined,
      "web2",
    );
    expect(web2).toEqual(build);
  });

  it("loads three action pathways with step-level resources", () => {
    const ada = contentRepository.getPathway("get-started-with-ada", "en");
    expect(ada?.kind).toBe("action");
    const adaSteps = contentRepository.getPathwaySteps("get-started-with-ada", "en");
    expect(adaSteps).toHaveLength(6);
    expect(
      contentRepository.getStep("get-started-with-ada", "wallet-safety", "en")
        ?.resourceIds,
    ).toContain("cardano-org-common-scams");
  });

  it("resolves conditional entry steps for build pathway", () => {
    expect(contentRepository.resolveEntryStepId("start-building-on-cardano")).toBe(
      "developer-landscape",
    );
    expect(
      contentRepository.resolveEntryStepId("start-building-on-cardano", {
        devExperience: "web2",
      }),
    ).toBe("set-up-environment");
  });

  it("loads pathway outcomes with valid direction references", () => {
    const outcome = contentRepository.getPathwayOutcome("get-started-with-ada");
    expect(outcome?.suggestedDirectionIds).toContain("build");
    expect(outcome?.ecosystemFallbackDirectionId).toBe("use");
  });

  it("maps use direction to stake-ada and get-started-with-ada pathways", () => {
    expect(contentRepository.resolveDirectionPathwayIds("use")).toEqual([
      "stake-ada",
      "get-started-with-ada",
    ]);
  });

  it("resolves contribute content-creator role route", () => {
    const ids = contentRepository.resolveDirectionResourceIds(
      "contribute",
      "content-creator",
    );
    expect(ids.length).toBeGreaterThan(0);
    expect(ids[0]).toBe("cardano-org-what-is");
  });

  it("has unique catalog resource ids", () => {
    const ids = contentRepository.getResources("en").map((resource) => resource.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("marks explore-cardano as foundation pathway", () => {
    expect(contentRepository.getFoundationPathwayId()).toBe("explore-cardano");
  });
});
