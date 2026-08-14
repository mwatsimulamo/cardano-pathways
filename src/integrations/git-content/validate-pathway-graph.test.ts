import { describe, expect, it } from "vitest";
import { validatePathwayGraph } from "./validate-pathway-graph";
import type { CatalogPathway, PathwayOutcome } from "../../../content/schemas/content";
import type { PathwaySpecializationChoice } from "./pathway-specialization-types";

const publishedPathway = (
  id: string,
  prerequisites: string[] = [],
): CatalogPathway => ({
  id,
  slug: id,
  goalIds: [],
  stepOrder: ["step"],
  entryPoints: [{ id: "default", stepId: "step", labelKey: "entry.default" }],
  prerequisites,
  status: "published",
  kind: "specialization",
  lastReviewedAt: "2026-08-13",
});

describe("validatePathwayGraph", () => {
  it("accepts valid outcome and specialization references", () => {
    const pathways = [
      publishedPathway("parent"),
      publishedPathway("child", ["parent"]),
    ];
    const outcomes: PathwayOutcome[] = [
      {
        pathwayId: "parent",
        suggestedPathwayIds: ["child"],
        suggestedDirectionIds: [],
      },
      { pathwayId: "child", suggestedPathwayIds: [], suggestedDirectionIds: [] },
    ];
    const choices: PathwaySpecializationChoice[] = [
      {
        pathwayId: "parent",
        stepId: "choose",
        questionId: "q",
        options: [{ id: "child", pathwayId: "child", ecosystemResourceIds: [] }],
      },
    ];
    expect(() => validatePathwayGraph(pathways, outcomes, choices)).not.toThrow();
  });

  it("rejects unknown prerequisite references", () => {
    const pathways = [publishedPathway("child", ["missing"])];
    expect(() => validatePathwayGraph(pathways, [], [])).toThrow(
      /unknown prerequisite/,
    );
  });

  it("rejects circular outcome suggestions", () => {
    const pathways = [publishedPathway("a"), publishedPathway("b")];
    const outcomes: PathwayOutcome[] = [
      { pathwayId: "a", suggestedPathwayIds: ["b"], suggestedDirectionIds: [] },
      { pathwayId: "b", suggestedPathwayIds: ["a"], suggestedDirectionIds: [] },
    ];
    expect(() => validatePathwayGraph(pathways, outcomes, [])).toThrow(/Circular/);
  });
});
