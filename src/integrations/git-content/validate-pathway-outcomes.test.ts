import { describe, expect, it } from "vitest";
import { validatePathwayOutcomes } from "./validate-pathway-outcomes";

const directions = new Set(["use", "build", "govern", "learn"]);
const published = new Set(["get-started-with-ada", "start-building-on-cardano"]);

describe("validatePathwayOutcomes", () => {
  it("accepts valid outcomes", () => {
    expect(() =>
      validatePathwayOutcomes(
        [
          {
            pathwayId: "get-started-with-ada",
            suggestedPathwayIds: [],
            suggestedDirectionIds: ["build"],
            ecosystemFallbackDirectionId: "use",
          },
        ],
        published,
        directions,
      ),
    ).not.toThrow();
  });

  it("rejects unpublished suggested pathway", () => {
    expect(() =>
      validatePathwayOutcomes(
        [
          {
            pathwayId: "get-started-with-ada",
            suggestedPathwayIds: ["future-pathway"],
            suggestedDirectionIds: [],
          },
        ],
        published,
        directions,
      ),
    ).toThrow(/unpublished pathway/);
  });

  it("rejects unknown direction reference", () => {
    expect(() =>
      validatePathwayOutcomes(
        [
          {
            pathwayId: "get-started-with-ada",
            suggestedPathwayIds: [],
            suggestedDirectionIds: ["unknown-direction"],
          },
        ],
        published,
        directions,
      ),
    ).toThrow(/unknown direction/);
  });
});
