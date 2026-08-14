import { describe, expect, it } from "vitest";
import { validatePathwayCheckpoints } from "./validate-pathway-checkpoints";

describe("validatePathwayCheckpoints", () => {
  const published = new Set(["stake-ada"]);

  it("accepts a valid checklist checkpoint with locale copy", () => {
    expect(() =>
      validatePathwayCheckpoints(
        [
          {
            pathwayId: "stake-ada",
            type: "checklist",
            optional: true,
            itemIds: ["custody-understanding"],
          },
        ],
        published,
        {
          en: {
            "stake-ada": {
              title: "Before you continue",
              intro: "Intro",
              continueLabel: "Continue",
              items: { "custody-understanding": "Item one" },
            },
          },
          fr: {
            "stake-ada": {
              title: "Avant de continuer",
              intro: "Intro",
              continueLabel: "Continuer",
              items: { "custody-understanding": "Item un" },
            },
          },
        },
      ),
    ).not.toThrow();
  });

  it("rejects missing locale item labels", () => {
    expect(() =>
      validatePathwayCheckpoints(
        [
          {
            pathwayId: "stake-ada",
            type: "checklist",
            optional: true,
            itemIds: ["custody-understanding", "pool-evaluation"],
          },
        ],
        published,
        {
          en: {
            "stake-ada": {
              title: "Before you continue",
              intro: "Intro",
              continueLabel: "Continue",
              items: { "custody-understanding": "Item one" },
            },
          },
          fr: {
            "stake-ada": {
              title: "Avant de continuer",
              intro: "Intro",
              continueLabel: "Continuer",
              items: { "custody-understanding": "Item un" },
            },
          },
        },
      ),
    ).toThrow(/pool-evaluation/);
  });
});
