import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { OpenAIInterpretationProvider } from "../../server/interpretation/openai/openai-interpretation-provider";
import type { StructuredInterpretationClient } from "../../server/interpretation/openai/openai-structured-client";
import {
  ProviderApiError,
  ProviderTimeoutError,
} from "../../server/interpretation/providers/interpretation-provider";
import { INTERPRETATION_JSON_SCHEMA } from "../../server/interpretation/openai/interpretation-json-schema";
import { stripNullFields } from "../../server/interpretation/openai/strip-null-fields";
import { createInterpretationProvider } from "../../server/interpretation/providers/create-provider";
import { UnconfiguredInterpretationProvider } from "../../server/interpretation/providers/unconfigured-provider";
import { FixtureInterpretationProvider } from "../../server/interpretation/fixture-interpreter";

function createMockClient(
  impl: StructuredInterpretationClient["createStructuredInterpretation"],
): StructuredInterpretationClient {
  return { createStructuredInterpretation: impl };
}

const baseConfig = { apiKey: "test-key", model: "gpt-5.4-nano" };

describe("INTERPRETATION_JSON_SCHEMA", () => {
  it("does not expose pathwayId, resource IDs, or URLs", () => {
    const schemaText = JSON.stringify(INTERPRETATION_JSON_SCHEMA);
    expect(schemaText).not.toContain("pathwayId");
    expect(schemaText).not.toContain("stepId");
    expect(schemaText).not.toContain("resourceId");
    expect(schemaText).not.toContain("recommendedPathway");
    expect(schemaText).not.toContain("recommendedResource");
  });
});

describe("stripNullFields", () => {
  it("removes null optional fields", () => {
    expect(
      stripNullFields({
        confidence: "high",
        intentId: "build",
        directionId: null,
        familiarity: null,
        roleId: null,
        devExperience: "web2",
        specializationTrack: null,
        needsClarification: null,
        nonCardano: null,
        ambiguous: null,
      }),
    ).toEqual({
      confidence: "high",
      intentId: "build",
      devExperience: "web2",
    });
  });
});

describe("OpenAIInterpretationProvider", () => {
  it("returns valid EN build interpretation", async () => {
    const client = createMockClient(async () => ({
      raw: {
        confidence: "high",
        intentId: "build",
        directionId: "build",
        familiarity: null,
        roleId: null,
        devExperience: "web2",
        specializationTrack: null,
        needsClarification: null,
        nonCardano: null,
        ambiguous: null,
      },
      model: "gpt-5.4-nano",
      latencyMs: 120,
    }));

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    const result = await provider.interpret(
      "I'm a React developer and want to build on Cardano",
      "en",
    );

    expect(result.directionId).toBe("build");
    expect(result.devExperience).toBe("web2");
    expect(result).not.toHaveProperty("pathwayId");
  });

  it("returns valid FR governance interpretation", async () => {
    const client = createMockClient(async () => ({
      raw: {
        confidence: "high",
        intentId: "governance",
        directionId: "govern",
        familiarity: "user",
        roleId: null,
        devExperience: null,
        specializationTrack: null,
        needsClarification: null,
        nonCardano: null,
        ambiguous: null,
      },
      model: "gpt-5.4-nano",
      latencyMs: 100,
    }));

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    const result = await provider.interpret(
      "Je veux participer à la gouvernance Cardano",
      "fr",
    );

    expect(result.directionId).toBe("govern");
    expect(result.intentId).toBe("governance");
  });

  it("handles ambiguous input", async () => {
    const client = createMockClient(async () => ({
      raw: {
        confidence: "low",
        intentId: null,
        directionId: null,
        familiarity: null,
        roleId: null,
        devExperience: null,
        specializationTrack: null,
        needsClarification: { questionId: "achievement" },
        nonCardano: null,
        ambiguous: true,
      },
      model: "gpt-5.4-nano",
      latencyMs: 80,
    }));

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    const result = await provider.interpret(
      "I want to do something with Cardano",
      "en",
    );

    expect(result.ambiguous).toBe(true);
    expect(result.needsClarification?.questionId).toBe("achievement");
  });

  it("handles non-Cardano input", async () => {
    const client = createMockClient(async () => ({
      raw: {
        confidence: "low",
        intentId: null,
        directionId: null,
        familiarity: null,
        roleId: null,
        devExperience: null,
        specializationTrack: null,
        needsClarification: null,
        nonCardano: true,
        ambiguous: null,
      },
      model: "gpt-5.4-nano",
      latencyMs: 70,
    }));

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    const result = await provider.interpret("Help me book a hotel in Paris", "en");

    expect(result.nonCardano).toBe(true);
  });

  it("returns invalid taxonomy for handler validation when unknown values appear", async () => {
    const client = createMockClient(async () => ({
      raw: {
        confidence: "high",
        intentId: "made-up-intent",
        directionId: null,
        familiarity: null,
        roleId: null,
        devExperience: null,
        specializationTrack: null,
        needsClarification: null,
        nonCardano: null,
        ambiguous: null,
      },
      model: "gpt-5.4-nano",
      latencyMs: 90,
    }));

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    const result = await provider.interpret("build on cardano", "en");

    expect(result).toHaveProperty("intentId", "made-up-intent");
  });

  it("propagates provider timeout errors", async () => {
    const client = createMockClient(async () => {
      throw new ProviderTimeoutError();
    });

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    await expect(provider.interpret("build", "en")).rejects.toBeInstanceOf(
      ProviderTimeoutError,
    );
  });

  it("propagates provider API errors", async () => {
    const client = createMockClient(async () => {
      throw new ProviderApiError("OpenAI returned empty content");
    });

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    await expect(provider.interpret("build", "en")).rejects.toBeInstanceOf(
      ProviderApiError,
    );
  });

  it("uses configured model from client request", async () => {
    const createStructuredInterpretation = vi.fn(async () => ({
      raw: {
        confidence: "high",
        intentId: "build",
        directionId: "build",
        familiarity: null,
        roleId: null,
        devExperience: "web2",
        specializationTrack: null,
        needsClarification: null,
        nonCardano: null,
        ambiguous: null,
      },
      model: "gpt-5.4-mini",
      latencyMs: 50,
    }));

    const provider = new OpenAIInterpretationProvider(
      { apiKey: "test-key", model: "gpt-5.4-mini" },
      () => createMockClient(createStructuredInterpretation),
    );

    await provider.interpret("React build Cardano", "en");

    expect(createStructuredInterpretation).toHaveBeenCalledWith(
      expect.objectContaining({ model: "gpt-5.4-mini" }),
    );
  });

  it("cannot return pathwayId because schema and strip logic exclude it", async () => {
    const client = createMockClient(async () => ({
      raw: {
        confidence: "high",
        intentId: "build",
        directionId: "build",
        familiarity: null,
        roleId: null,
        devExperience: "cardano",
        specializationTrack: "smart-contracts",
        needsClarification: null,
        nonCardano: null,
        ambiguous: null,
        pathwayId: "smart-contract-development",
      },
      model: "gpt-5.4-nano",
      latencyMs: 60,
    }));

    const provider = new OpenAIInterpretationProvider(baseConfig, () => client);
    const result = await provider.interpret("smart contracts", "en");

    expect(result).not.toHaveProperty("pathwayId");
    expect(result.specializationTrack).toBe("smart-contracts");
  });
});

describe("createInterpretationProvider openai branch", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns UnconfiguredInterpretationProvider when openai is selected without API key", () => {
    process.env.INTERPRET_PROVIDER = "openai";
    delete process.env.OPENAI_API_KEY;

    const provider = createInterpretationProvider(process.env);
    expect(provider).toBeInstanceOf(UnconfiguredInterpretationProvider);
  });

  it("returns OpenAIInterpretationProvider when openai is configured", () => {
    process.env.INTERPRET_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "sk-test";
    process.env.OPENAI_INTERPRET_MODEL = "gpt-5.4-nano";

    const provider = createInterpretationProvider(process.env);
    expect(provider).toBeInstanceOf(OpenAIInterpretationProvider);
  });

  it("returns FixtureInterpretationProvider for fixture mode", () => {
    process.env.INTERPRET_PROVIDER = "fixture";
    const provider = createInterpretationProvider(process.env);
    expect(provider).toBeInstanceOf(FixtureInterpretationProvider);
  });
});
