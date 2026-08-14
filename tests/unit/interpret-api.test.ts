import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { handleInterpretRequest } from "../../server/interpretation/handle-interpret-request";
import {
  ProviderTimeoutError,
  ProviderUnavailableError,
} from "../../server/interpretation/providers/interpretation-provider";

vi.mock("../../server/interpretation/providers/create-provider", () => ({
  createInterpretationProvider: vi.fn(),
}));

import { createInterpretationProvider } from "../../server/interpretation/providers/create-provider";
import { FixtureInterpretationProvider } from "../../server/interpretation/fixture-interpreter";

const mockedCreateProvider = vi.mocked(createInterpretationProvider);

describe("handleInterpretRequest", () => {
  beforeEach(() => {
    mockedCreateProvider.mockReturnValue(new FixtureInterpretationProvider());
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("accepts valid EN request", async () => {
    const result = await handleInterpretRequest("POST", {
      text: "I work with React and want to build on Cardano",
      locale: "en",
    });
    expect(result.status).toBe(200);
    if (result.status === 200) {
      expect(result.body.interpretation.directionId).toBe("build");
      expect(result.body.interpretation.devExperience).toBe("web2");
    }
  });

  it("accepts valid FR request", async () => {
    const result = await handleInterpretRequest("POST", {
      text: "Je veux participer à la gouvernance Cardano",
      locale: "fr",
    });
    expect(result.status).toBe(200);
    if (result.status === 200) {
      expect(result.body.interpretation.directionId).toBe("govern");
    }
  });

  it("rejects empty input", async () => {
    const result = await handleInterpretRequest("POST", { text: "   ", locale: "en" });
    expect(result.status).toBe(400);
    if (result.status !== 200) {
      expect(result.body.error).toBe("invalid_request");
    }
  });

  it("rejects whitespace-only input", async () => {
    const result = await handleInterpretRequest("POST", {
      text: "\n\t  \n",
      locale: "en",
    });
    expect(result.status).toBe(400);
  });

  it("rejects unsupported locale", async () => {
    const result = await handleInterpretRequest("POST", {
      text: "build",
      locale: "de",
    });
    expect(result.status).toBe(400);
  });

  it("rejects >500 character input", async () => {
    const result = await handleInterpretRequest("POST", {
      text: "a".repeat(501),
      locale: "en",
    });
    expect(result.status).toBe(400);
  });

  it("rejects malformed request body", async () => {
    const result = await handleInterpretRequest("POST", { foo: "bar" });
    expect(result.status).toBe(400);
  });

  it("rejects unsupported HTTP method", async () => {
    const result = await handleInterpretRequest("GET", { text: "build", locale: "en" });
    expect(result.status).toBe(405);
  });

  it("returns provider unavailable when provider throws ProviderUnavailableError", async () => {
    mockedCreateProvider.mockReturnValue({
      interpret: vi.fn().mockRejectedValue(new ProviderUnavailableError()),
    });

    const result = await handleInterpretRequest("POST", {
      text: "I want to build on Cardano with React",
      locale: "en",
    });
    expect(result.status).toBe(503);
    if (result.status !== 200) {
      expect(result.body.error).toBe("provider_unavailable");
    }
  });

  it("returns provider timeout", async () => {
    mockedCreateProvider.mockReturnValue({
      interpret: vi.fn().mockRejectedValue(new ProviderTimeoutError()),
    });

    const result = await handleInterpretRequest("POST", {
      text: "React build Cardano",
      locale: "en",
    });
    expect(result.status).toBe(504);
    if (result.status !== 200) {
      expect(result.body.error).toBe("provider_timeout");
    }
  });

  it("returns validation failure for malformed provider output", async () => {
    mockedCreateProvider.mockReturnValue({
      interpret: vi.fn().mockResolvedValue({
        confidence: "high",
        intentId: "made-up-intent",
      }),
    });

    const result = await handleInterpretRequest("POST", {
      text: "React build Cardano",
      locale: "en",
    });
    expect(result.status).toBe(503);
    if (result.status !== 200) {
      expect(result.body.error).toBe("validation_failed");
    }
  });

  it("returns internal error for unexpected provider failures", async () => {
    mockedCreateProvider.mockReturnValue({
      interpret: vi.fn().mockRejectedValue(new Error("boom")),
    });

    const result = await handleInterpretRequest("POST", {
      text: "React build Cardano",
      locale: "en",
    });
    expect(result.status).toBe(500);
    if (result.status !== 200) {
      expect(result.body.error).toBe("internal_error");
    }
  });

  it("does not accept pathwayId in interpretation output contract", async () => {
    const result = await handleInterpretRequest("POST", {
      text: "React build Cardano",
      locale: "en",
    });
    expect(result.status).toBe(200);
    if (result.status === 200) {
      expect(result.body.interpretation).not.toHaveProperty("pathwayId");
    }
  });
});
