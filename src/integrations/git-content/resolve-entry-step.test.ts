import { describe, expect, it } from "vitest";
import { resolveEntryStepId } from "./resolve-entry-step";

const buildPathway = {
  entryPoints: [
    {
      id: "entry-default",
      stepId: "developer-landscape",
      labelKey: "entry.default",
      condition: "default",
    },
    {
      id: "entry-web2",
      stepId: "set-up-environment",
      labelKey: "entry.web2",
      condition: "devExperience:web2",
    },
    {
      id: "entry-blockchain",
      stepId: "how-cardano-differs",
      labelKey: "entry.blockchain",
      condition: "devExperience:blockchain",
    },
    {
      id: "entry-cardano",
      stepId: "extend-and-contribute",
      labelKey: "entry.cardano",
      condition: "devExperience:cardano",
    },
  ],
};

describe("resolveEntryStepId", () => {
  it("returns default entry when no context", () => {
    expect(resolveEntryStepId(buildPathway)).toBe("developer-landscape");
  });

  it("returns web2 entry for web2 devExperience", () => {
    expect(resolveEntryStepId(buildPathway, { devExperience: "web2" })).toBe(
      "set-up-environment",
    );
  });

  it("returns blockchain entry for blockchain devExperience", () => {
    expect(resolveEntryStepId(buildPathway, { devExperience: "blockchain" })).toBe(
      "how-cardano-differs",
    );
  });

  it("returns cardano entry for cardano devExperience", () => {
    expect(resolveEntryStepId(buildPathway, { devExperience: "cardano" })).toBe(
      "extend-and-contribute",
    );
  });

  it("falls back to default for beginner devExperience", () => {
    expect(resolveEntryStepId(buildPathway, { devExperience: "beginner" })).toBe(
      "developer-landscape",
    );
  });
});
