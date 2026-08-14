import { describe, expect, it } from "vitest";
import { validateStepResourceReferences } from "./validate-step-resources";
import type { CatalogResource, CatalogStep } from "../../../content/schemas/content";

const catalogResources: CatalogResource[] = [
  {
    id: "res-a",
    url: "https://example.com/a",
    publisher: "Test",
    publisherType: "cardano-organization",
    reviewStatus: "verified-by-maintainers",
    lastReviewedAt: "2026-07-01",
    reviewedBy: "@test",
    type: "documentation",
  },
];

describe("validateStepResourceReferences", () => {
  it("accepts valid step resource IDs", () => {
    const steps: CatalogStep[] = [
      { id: "s1", pathwayId: "p1", resourceIds: ["res-a"], nextStepId: null },
    ];
    expect(() => validateStepResourceReferences(steps, catalogResources)).not.toThrow();
  });

  it("accepts steps with zero resources", () => {
    const steps: CatalogStep[] = [
      { id: "s1", pathwayId: "p1", resourceIds: [], nextStepId: null },
    ];
    expect(() => validateStepResourceReferences(steps, catalogResources)).not.toThrow();
  });

  it("rejects unknown resource IDs", () => {
    const steps: CatalogStep[] = [
      { id: "s1", pathwayId: "p1", resourceIds: ["missing-id"], nextStepId: null },
    ];
    expect(() => validateStepResourceReferences(steps, catalogResources)).toThrow(
      /Unknown resource ID/,
    );
  });

  it("rejects duplicate IDs on the same step", () => {
    const steps: CatalogStep[] = [
      { id: "s1", pathwayId: "p1", resourceIds: ["res-a", "res-a"], nextStepId: null },
    ];
    expect(() => validateStepResourceReferences(steps, catalogResources)).toThrow(
      /Duplicate resource ID/,
    );
  });
});
