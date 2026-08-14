import OpenAI from "openai";
import { INTERPRETATION_REQUEST_TIMEOUT_MS } from "../types";
import type { InterpretApiLocale } from "../types";
import { INTERPRETATION_JSON_SCHEMA } from "./interpretation-json-schema";
import { buildSystemInstruction, buildUserMessage } from "./system-instruction";
import { ProviderApiError } from "../providers/interpretation-provider";

export interface StructuredInterpretationRequest {
  model: string;
  text: string;
  locale: InterpretApiLocale;
}

export interface StructuredInterpretationResponse {
  raw: unknown;
  model: string;
  latencyMs: number;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
  };
}

export interface StructuredInterpretationClient {
  createStructuredInterpretation(
    request: StructuredInterpretationRequest,
  ): Promise<StructuredInterpretationResponse>;
}

export function createOpenAIStructuredClient(
  apiKey: string,
): StructuredInterpretationClient {
  const timeoutMs = Math.max(INTERPRETATION_REQUEST_TIMEOUT_MS - 1_000, 5_000);
  const openai = new OpenAI({
    apiKey,
    timeout: timeoutMs,
    maxRetries: 0,
  });

  return {
    async createStructuredInterpretation({ model, text, locale }) {
      const started = Date.now();

      let response;
      try {
        response = await openai.chat.completions.create({
          model,
          messages: [
            { role: "system", content: buildSystemInstruction(locale) },
            { role: "user", content: buildUserMessage(text, locale) },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "interpretation_result",
              strict: true,
              schema: INTERPRETATION_JSON_SCHEMA,
            },
          },
          temperature: 0,
          max_completion_tokens: 256,
        });
      } catch (error) {
        throw mapOpenAIClientError(error);
      }

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new ProviderApiError("OpenAI returned empty content");
      }

      let raw: unknown;
      try {
        raw = JSON.parse(content);
      } catch {
        throw new ProviderApiError("OpenAI returned invalid JSON");
      }

      return {
        raw,
        model: response.model,
        latencyMs: Date.now() - started,
        usage: response.usage
          ? {
              prompt_tokens: response.usage.prompt_tokens ?? undefined,
              completion_tokens: response.usage.completion_tokens ?? undefined,
            }
          : undefined,
      };
    },
  };
}

function mapOpenAIClientError(error: unknown): Error {
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return error;
  }
  if (error instanceof ProviderApiError) {
    return error;
  }
  if (error instanceof OpenAI.APIError) {
    return new ProviderApiError(error.message);
  }
  if (error instanceof Error) {
    return error;
  }
  return new ProviderApiError("OpenAI request failed");
}
