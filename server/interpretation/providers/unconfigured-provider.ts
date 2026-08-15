import type { ProviderFailureReason } from "../provider-diagnostics.js";
import { logProviderDiagnostic } from "../provider-diagnostics.js";
import type { InterpretApiLocale } from "../types.js";
import type { InterpretationProvider } from "./interpretation-provider.js";
import { ProviderUnavailableError } from "./interpretation-provider.js";

export class UnconfiguredInterpretationProvider implements InterpretationProvider {
  constructor(
    private readonly reason: ProviderFailureReason = "provider_not_configured",
  ) {}

  async interpret(_text: string, _locale: InterpretApiLocale): Promise<never> {
    void _text;
    void _locale;
    logProviderDiagnostic("provider_request_failed", {
      provider: "unconfigured",
      reason: this.reason,
    });
    throw new ProviderUnavailableError(
      this.reason === "missing_api_key"
        ? "OpenAI API key is missing"
        : "Interpretation provider is not configured",
    );
  }
}
