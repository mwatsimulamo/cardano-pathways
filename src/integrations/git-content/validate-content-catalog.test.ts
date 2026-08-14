import { describe, expect, it } from "vitest";
import { validateContentCatalog } from "./validate-content-catalog";
import type { CatalogSnapshot } from "./catalog-snapshot";
import type {
  CatalogPathway,
  CatalogResource,
  CatalogStep,
} from "../../../content/schemas/content";

const resource: CatalogResource = {
  id: "docs-sample",
  url: "https://example.com/docs",
  publisher: "Example",
  publisherType: "cardano-organization",
  reviewStatus: "verified-by-maintainers",
  lastReviewedAt: "2026-08-13",
  reviewedBy: "@test",
  type: "documentation",
};

const pathway: CatalogPathway = {
  id: "sample-pathway",
  slug: "sample-pathway",
  goalIds: [],
  stepOrder: ["step-one"],
  entryPoints: [{ id: "default", stepId: "step-one", labelKey: "entry.default" }],
  prerequisites: [],
  status: "published",
  kind: "action",
  lastReviewedAt: "2026-08-13",
};

const step: CatalogStep = {
  id: "step-one",
  pathwayId: "sample-pathway",
  resourceIds: ["docs-sample"],
  nextStepId: null,
};

function minimalCatalog(overrides: Partial<CatalogSnapshot> = {}): CatalogSnapshot {
  return {
    root: "/tmp",
    goals: [],
    resources: [resource],
    pathways: [pathway],
    steps: [step],
    directions: [{ id: "learn" }],
    directionResourceRoutes: [],
    directionPathwayMappings: [],
    pathwayOutcomes: [
      {
        pathwayId: "sample-pathway",
        suggestedPathwayIds: [],
        suggestedDirectionIds: ["learn"],
        ecosystemFallbackDirectionId: "learn",
      },
    ],
    pathwayCheckpoints: [],
    localePathwayCheckpoints: { en: {}, fr: {} },
    pathwayEntryRules: [],
    pathwaySpecializations: [],
    intentPathwayMappings: [],
    intentDirectionMappings: [],
    roleOptions: {},
    discoveryIntents: [],
    aliases: {},
    guidedFinder: { steps: [], reasonKeys: {} },
    localePathways: {
      en: [{ id: "sample-pathway", title: "Sample", description: "Sample pathway" }],
      fr: [{ id: "sample-pathway", title: "Exemple", description: "Parcours exemple" }],
    },
    localeGoals: { en: [], fr: [] },
    localeFiles: { en: [], fr: [] },
    ...overrides,
  };
}

describe("validateContentCatalog", () => {
  it("passes for a minimal valid catalog snapshot", () => {
    expect(() => validateContentCatalog(minimalCatalog())).not.toThrow();
  });

  it("reports missing locale pathway with a contributor-friendly message", () => {
    const catalog = minimalCatalog({
      localePathways: {
        en: [{ id: "sample-pathway", title: "Sample", description: "Sample pathway" }],
        fr: [],
      },
    });

    expect(() => validateContentCatalog(catalog)).toThrow(
      /Missing locale pathway "sample-pathway" for "fr"/,
    );
  });

  it("surfaces unknown resource references from step validation", () => {
    const catalog = minimalCatalog({
      steps: [{ ...step, resourceIds: ["missing-resource"] }],
    });

    expect(() => validateContentCatalog(catalog)).toThrow(
      /Unknown resource ID "missing-resource"/,
    );
  });
});
