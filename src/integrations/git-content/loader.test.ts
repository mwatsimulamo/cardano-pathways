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

  it("loads discovery intents and staking has no published pathway", () => {
    const intents = contentRepository.getDiscoveryIntents();
    expect(intents.map((i) => i.id)).toContain("staking");

    const mapping = contentRepository.getIntentPathwayMap().find((m) => m.intentId === "staking");
    expect(mapping?.pathwayIds).toHaveLength(0);
    expect(mapping?.fallbackPathwayId).toBe("explore-cardano");
  });

  it("loads EN aliases for understand intent", () => {
    const aliases = contentRepository.getIntentAliases("en");
    expect(aliases.understand?.length).toBeGreaterThan(0);
  });

  it("assigns step-specific resources for explore-cardano", () => {
    const whatIs = contentRepository.getStep("explore-cardano", "what-is-cardano", "en");
    const howWorks = contentRepository.getStep("explore-cardano", "how-cardano-works", "en");
    expect(whatIs?.resourceIds).toEqual(["cardano-org-what-is", "docs-cardano-intro"]);
    expect(howWorks?.resourceIds).toEqual(["docs-cardano-explainer", "cardano-org-ouroboros"]);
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
    const steps = contentRepository.getPathwaySteps("explore-cardano", "en");
    const introSteps = steps.filter((step) => step.resourceIds.includes("docs-cardano-intro"));
    expect(introSteps.length).toBeGreaterThan(1);
    const ids = new Set(contentRepository.getResources("en").map((r) => r.id));
    expect(ids.has("docs-cardano-intro")).toBe(true);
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
    expect(contentRepository.resolveDirectionResourceIds("use").length).toBeGreaterThan(0);
    expect(contentRepository.resolveDirectionResourceIds("govern").length).toBeGreaterThan(0);
  });

  it("resolves build web2 route when devExperience is set", () => {
    const general = contentRepository.resolveDirectionResourceIds("build");
    const web2 = contentRepository.resolveDirectionResourceIds("build", undefined, "web2");
    expect(web2.length).toBeGreaterThan(0);
    expect(web2).not.toEqual(general);
    expect(web2[0]).toBe("cardano-org-developers");
  });

  it("resolves contribute content-creator role route", () => {
    const ids = contentRepository.resolveDirectionResourceIds("contribute", "content-creator");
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
