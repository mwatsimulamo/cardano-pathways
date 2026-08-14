import { INTERPRET_PROVIDER_ENV } from "../types";
import { FixtureInterpretationProvider } from "../fixture-interpreter";
import { readOpenAIInterpretConfig } from "../openai/config";
import { OpenAIInterpretationProvider } from "../openai/openai-interpretation-provider";
import type { InterpretationProvider } from "./interpretation-provider";
import { UnconfiguredInterpretationProvider } from "./unconfigured-provider";

export function createInterpretationProvider(
  env: NodeJS.ProcessEnv = process.env,
): InterpretationProvider {
  const mode = env[INTERPRET_PROVIDER_ENV]?.trim().toLowerCase();

  if (mode === "fixture") {
    return new FixtureInterpretationProvider();
  }

  if (mode === "openai") {
    const config = readOpenAIInterpretConfig(env);
    if (!config) {
      return new UnconfiguredInterpretationProvider();
    }
    return new OpenAIInterpretationProvider(config);
  }

  return new UnconfiguredInterpretationProvider();
}
