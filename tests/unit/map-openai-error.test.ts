import { describe, expect, it } from "vitest";
import OpenAI from "openai";
import {
  getProviderFailureReason,
  mapOpenAIClientError,
} from "../../server/interpretation/openai/map-openai-error";
import {
  ProviderApiError,
  ProviderTimeoutError,
  ProviderUnavailableError,
} from "../../server/interpretation/providers/interpretation-provider";

describe("mapOpenAIClientError", () => {
  it("maps auth failures to ProviderUnavailableError", () => {
    const error = mapOpenAIClientError(
      new OpenAI.APIError(401, undefined, "Invalid API key", undefined),
    );
    expect(error).toBeInstanceOf(ProviderUnavailableError);
  });

  it("maps quota failures to ProviderApiError", () => {
    const error = mapOpenAIClientError(
      new OpenAI.APIError(429, undefined, "Rate limit exceeded", undefined),
    );
    expect(error).toBeInstanceOf(ProviderApiError);
    expect(error.message).toMatch(/quota|rate limit/i);
  });

  it("maps model-not-found failures to ProviderApiError", () => {
    const error = mapOpenAIClientError(
      new OpenAI.APIError(
        404,
        undefined,
        "The model `fake-model` does not exist",
        undefined,
      ),
    );
    expect(error).toBeInstanceOf(ProviderApiError);
    expect(error.message).toMatch(/model/i);
  });

  it("maps timeout failures to ProviderTimeoutError", () => {
    const error = mapOpenAIClientError(new OpenAI.APIConnectionTimeoutError());
    expect(error).toBeInstanceOf(ProviderTimeoutError);
  });
});

describe("getProviderFailureReason", () => {
  it("classifies missing API key diagnostics", () => {
    expect(
      getProviderFailureReason(
        new ProviderUnavailableError("OpenAI API key is missing"),
      ),
    ).toBe("missing_api_key");
  });

  it("classifies quota diagnostics", () => {
    expect(
      getProviderFailureReason(new ProviderApiError("OpenAI quota exceeded")),
    ).toBe("insufficient_quota");
  });

  it("classifies unsupported model diagnostics", () => {
    expect(
      getProviderFailureReason(
        new ProviderApiError("OpenAI model is not available for this account"),
      ),
    ).toBe("unsupported_model");
  });
});
