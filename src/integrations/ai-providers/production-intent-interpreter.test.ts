import { describe, expect, it, vi } from "vitest";
import { ProductionIntentInterpreter } from "./production-intent-interpreter";
import {
  HttpIntentInterpreter,
  HttpInterpretationError,
} from "./http-intent-interpreter";
import { mockIntentInterpreter } from "./mock-intent-interpreter";
import { normalizeInterpretation } from "@/domain/navigation/normalize-interpretation";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";

describe("ProductionIntentInterpreter", () => {
  it("uses high-confidence alias without calling HTTP", async () => {
    const http = {
      interpret: vi.fn(),
    };
    const interpreter = new ProductionIntentInterpreter(
      http as unknown as HttpIntentInterpreter,
    );

    const result = await interpreter.interpret("I want to understand Cardano", "en");

    expect(result.intentId).toBe("understand");
    expect(http.interpret).not.toHaveBeenCalled();
  });

  it("calls HTTP when alias match is not high confidence", async () => {
    const http = {
      interpret: vi.fn().mockResolvedValue({
        confidence: "high",
        intentId: "build",
        directionId: "build",
        devExperience: "web2",
      }),
    };
    const interpreter = new ProductionIntentInterpreter(
      http as unknown as HttpIntentInterpreter,
    );

    const result = await interpreter.interpret(
      "I work with React and TypeScript and want to start developing on Cardano.",
      "en",
    );

    expect(http.interpret).toHaveBeenCalledOnce();
    expect(result.devExperience).toBe("web2");
  });

  it("returns providerUnavailable when HTTP fails", async () => {
    const http = {
      interpret: vi
        .fn()
        .mockRejectedValue(new HttpInterpretationError("provider_unavailable")),
    };
    const interpreter = new ProductionIntentInterpreter(
      http as unknown as HttpIntentInterpreter,
    );

    const result = await interpreter.interpret(
      "I work with React and TypeScript and want to start developing on Cardano.",
      "en",
    );

    expect(result.providerUnavailable).toBe(true);
  });

  it("does not invoke MockIntentInterpreter in production flow", async () => {
    const mockSpy = vi.spyOn(mockIntentInterpreter, "interpret");
    const http = {
      interpret: vi
        .fn()
        .mockRejectedValue(new HttpInterpretationError("network_error")),
    };
    const interpreter = new ProductionIntentInterpreter(
      http as unknown as HttpIntentInterpreter,
    );

    await interpreter.interpret("some novel phrase about cardano building", "en");

    expect(mockSpy).not.toHaveBeenCalled();
    mockSpy.mockRestore();
  });

  it("keeps PathwayMatcher downstream for HTTP interpretation", async () => {
    const http = {
      interpret: vi.fn().mockResolvedValue({
        confidence: "high",
        intentId: "build",
        directionId: "build",
        devExperience: "web2",
      }),
    };
    const interpreter = new ProductionIntentInterpreter(
      http as unknown as HttpIntentInterpreter,
    );
    const interpretation = await interpreter.interpret(
      "I work with React and TypeScript and want to start developing on Cardano.",
      "en",
    );
    const { matchedIntent, userContext } = normalizeInterpretation(interpretation);
    const recommendation = pathwayMatcher.recommend({
      locale: "en",
      matchedIntent,
      userContext: { ...userContext, completedFoundation: true },
    });

    expect(recommendation.pathwayId).toBe("start-building-on-cardano");
  });
});
