import { describe, expect, it } from "vitest";
import {
  interpretationResultSchema,
  createFallbackInterpretation,
} from "../../../content/schemas/interpretation";
import { validateInterpretationResult } from "./validate-interpretation";

describe("validateInterpretationResult", () => {
  it("accepts valid taxonomy values", () => {
    const result = validateInterpretationResult({
      intentId: "build",
      directionId: "build",
      devExperience: "web2",
      confidence: "high",
    });
    expect(result?.intentId).toBe("build");
  });

  it("rejects unknown intent IDs", () => {
    expect(
      validateInterpretationResult({
        intentId: "trade-memecoins",
        confidence: "high",
      }),
    ).toBeNull();
  });

  it("rejects pathway IDs in interpreter output", () => {
    expect(
      interpretationResultSchema.safeParse({
        pathwayId: "stake-ada",
        confidence: "high",
      }).success,
    ).toBe(false);
  });

  it("returns fallback for invalid payloads", () => {
    expect(createFallbackInterpretation().ambiguous).toBe(true);
  });
});
