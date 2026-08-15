import { interpretationResultSchema } from "../../../content/schemas/interpretation.js";
import type { InterpretationResult } from "../../../content/schemas/interpretation.js";
import { detectClarificationNeeded } from "../detect-clarification-server.js";
import { logProviderDiagnostic } from "../provider-diagnostics.js";
import type { InterpretApiLocale } from "../types.js";
import { type InterpretationProvider } from "../providers/interpretation-provider.js";
import type { OpenAIInterpretConfig } from "./config.js";
import { stripNullFields } from "./strip-null-fields.js";
import {
  createOpenAIStructuredClient,
  type StructuredInterpretationClient,
} from "./openai-structured-client.js";
import { getProviderFailureReason, mapOpenAIClientError } from "./map-openai-error.js";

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
      const mapped = mapOpenAIClientError(error);
      logProviderDiagnostic("provider_request_failed", {
        provider: "openai",
        model: this.config.model,
        reason: getProviderFailureReason(mapped),
      });
      throw mapped;
    }
  }
}
