import { INTERPRET_PROVIDER_ENV } from "../types";
import { FixtureInterpretationProvider } from "../fixture-interpreter";
import { readOpenAIInterpretConfig } from "../openai/config";
import { OpenAIInterpretationProvider } from "../openai/openai-interpretation-provider";
import { logProviderDiagnostic } from "../provider-diagnostics";
import type { InterpretationProvider } from "./interpretation-provider";
import { UnconfiguredInterpretationProvider } from "./unconfigured-provider";

export function createInterpretationProvider(
  env: NodeJS.ProcessEnv = process.env,
): InterpretationProvider {
  const mode = env[INTERPRET_PROVIDER_ENV]?.trim().toLowerCase();

  if (mode === "fixture") {
    logProviderDiagnostic("provider_config", {
      provider: "fixture",
      apiKeyConfigured: false,
    });
    return new FixtureInterpretationProvider();
  }

  if (mode === "openai") {
    const config = readOpenAIInterpretConfig(env);
    if (!config) {
      logProviderDiagnostic("provider_config", {
        provider: "openai",
        apiKeyConfigured: false,
        reason: "missing_api_key",
      });
      return new UnconfiguredInterpretationProvider("missing_api_key");
    }
    logProviderDiagnostic("provider_config", {
      provider: "openai",
      model: config.model,
      apiKeyConfigured: true,
    });
    return new OpenAIInterpretationProvider(config);
  }

  logProviderDiagnostic("provider_config", {
    provider: "unconfigured",
    apiKeyConfigured: false,
    reason: "provider_not_configured",
  });
  return new UnconfiguredInterpretationProvider("provider_not_configured");
}
