import { interpretationResultSchema } from "../../../content/schemas/interpretation";
import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { detectClarificationNeeded } from "../detect-clarification-server";
import { logProviderDiagnostic } from "../provider-diagnostics";
import type { InterpretApiLocale } from "../types";
import {
  ProviderApiError,
  ProviderTimeoutError,
  ProviderUnavailableError,
  type InterpretationProvider,
} from "../providers/interpretation-provider";
import type { OpenAIInterpretConfig } from "./config";
import { stripNullFields } from "./strip-null-fields";
import {
  createOpenAIStructuredClient,
  type StructuredInterpretationClient,
} from "./openai-structured-client";
import OpenAI from "openai";

export class OpenAIInterpretationProvider implements InterpretationProvider {
  private client: StructuredInterpretationClient | null = null;

  constructor(
    private readonly config: OpenAIInterpretConfig,
    private readonly clientFactory: (
      apiKey: string,
    ) => StructuredInterpretationClient = createOpenAIStructuredClient,
  ) {}

  private getClient(): StructuredInterpretationClient {
    if (!this.client) {
      this.client = this.clientFactory(this.config.apiKey);
    }
    return this.client;
  }

  async interpret(
    text: string,
    locale: InterpretApiLocale,
  ): Promise<InterpretationResult> {
    logProviderDiagnostic("provider_request_started", {
      provider: "openai",
      model: this.config.model,
    });

    try {
      const response = await this.getClient().createStructuredInterpretation({
        model: this.config.model,
        text,
        locale,
      });

      const stripped = stripNullFields(response.raw);
      const parsed = interpretationResultSchema.safeParse(stripped);

      if (!parsed.success) {
        logProviderDiagnostic("provider_request_failed", {
          provider: "openai",
          model: response.model,
          latencyMs: response.latencyMs,
          reason: "validation_failed",
        });
        return stripped as InterpretationResult;
      }

      const result = detectClarificationNeeded(parsed.data);

      logProviderDiagnostic("provider_request_succeeded", {
        provider: "openai",
        model: response.model,
        latencyMs: response.latencyMs,
        promptTokens: response.usage?.prompt_tokens,
        completionTokens: response.usage?.completion_tokens,
      });

      return result;
    } catch (error) {
      logProviderDiagnostic("provider_request_failed", {
        provider: "openai",
        model: this.config.model,
        reason: error instanceof Error ? error.message : "unknown",
      });
      throw mapProviderError(error);
    }
  }
}

function mapProviderError(error: unknown): Error {
  if (
    error instanceof ProviderUnavailableError ||
    error instanceof ProviderTimeoutError
  ) {
    return error;
  }
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return new ProviderTimeoutError();
  }
  if (error instanceof OpenAI.APIError) {
    if (error.status === 401 || error.status === 403) {
      return new ProviderUnavailableError("OpenAI API key is invalid or unauthorized");
    }
  }
  if (error instanceof ProviderApiError) {
    return error;
  }
  if (error instanceof Error) {
    return error;
  }
  return new ProviderApiError("OpenAI request failed");
}
