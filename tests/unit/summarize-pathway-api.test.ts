import { describe, expect, it, vi, afterEach } from "vitest";

vi.mock("../../server/summarization/load-pathway-summary-source", () => ({
  loadPathwaySummarySource: vi.fn(() => ({
    pathwayId: "explore-cardano",
    locale: "en" as const,
    title: "Explore Cardano",
    description: "Learn Cardano foundations.",
    kind: "foundation",
    prerequisites: [],
    prerequisiteTitles: [],
    stepTitles: ["What is Cardano?", "Next steps"],
    stepSummaries: ["Understand Cardano", "Choose direction"],
    resourceTitles: [],
  })),
}));

import { handleSummarizePathwayRequest } from "../../server/summarization/handle-summarize-request";

vi.mock("../../server/summarization/create-summary-provider", () => ({
  createPathwaySummaryProvider: vi.fn(),
}));

import { createPathwaySummaryProvider } from "../../server/summarization/create-summary-provider";
import { FixturePathwaySummaryProvider } from "../../server/summarization/pathway-summary-provider";

const mockedCreateProvider = vi.mocked(createPathwaySummaryProvider);

describe("handleSummarizePathwayRequest", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns a fixture summary for a published pathway", async () => {
    mockedCreateProvider.mockReturnValue(new FixturePathwaySummaryProvider());
    const result = await handleSummarizePathwayRequest("POST", {
      pathwayId: "explore-cardano",
      locale: "en",
    });
    expect(result.status).toBe(200);
    if (result.status === 200) {
      expect(result.body.summary.overview).toContain("Explore Cardano");
      expect(result.body.summary.youWillExplore.length).toBeGreaterThan(0);
    }
  });

  it("rejects unknown pathways", async () => {
    const { loadPathwaySummarySource } =
      await import("../../server/summarization/load-pathway-summary-source");
    vi.mocked(loadPathwaySummarySource).mockReturnValueOnce(null);

    const result = await handleSummarizePathwayRequest("POST", {
      pathwayId: "does-not-exist",
      locale: "en",
    });
    expect(result.status).toBe(404);
  });

  it("rejects unsupported methods", async () => {
    const result = await handleSummarizePathwayRequest("GET", {
      pathwayId: "explore-cardano",
      locale: "en",
    });
    expect(result.status).toBe(405);
  });
});
