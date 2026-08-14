import { describe, expect, it, vi } from "vitest";
import {
  HttpIntentInterpreter,
  HttpInterpretationError,
} from "./http-intent-interpreter";

describe("HttpIntentInterpreter", () => {
  it("parses successful response", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        interpretation: {
          confidence: "high",
          intentId: "build",
          directionId: "build",
          devExperience: "web2",
        },
      }),
    });

    const interpreter = new HttpIntentInterpreter({ fetchImpl });
    const result = await interpreter.interpret("build with react on cardano", "en");

    expect(result.devExperience).toBe("web2");
    expect(fetchImpl).toHaveBeenCalledWith(
      "/api/interpret",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("throws on invalid taxonomy response", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        interpretation: {
          confidence: "high",
          intentId: "invalid-intent",
        },
      }),
    });

    const interpreter = new HttpIntentInterpreter({ fetchImpl });
    await expect(interpreter.interpret("build", "en")).rejects.toBeInstanceOf(
      HttpInterpretationError,
    );
  });

  it("throws on provider unavailable", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "provider_unavailable" }),
    });

    const interpreter = new HttpIntentInterpreter({ fetchImpl });
    await expect(interpreter.interpret("build", "en")).rejects.toMatchObject({
      code: "provider_unavailable",
    });
  });

  it("throws on timeout abort", async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error("aborted"), { name: "AbortError" }));
    const interpreter = new HttpIntentInterpreter({ fetchImpl, timeoutMs: 10 });
    await expect(interpreter.interpret("build", "en")).rejects.toMatchObject({
      code: "provider_timeout",
    });
  });
});
