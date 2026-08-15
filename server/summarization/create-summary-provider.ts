import { pathwaySummaryResultSchema } from "../../content/schemas/pathway-summary.js";
import { readOpenAIInterpretConfig } from "../interpretation/openai/config.js";
import type { PathwaySummaryProvider } from "./pathway-summary-provider.js";
import {
  FixturePathwaySummaryProvider,
  UnconfiguredPathwaySummaryProvider,
} from "./pathway-summary-provider.js";
import { OpenAIPathwaySummaryProvider } from "./openai-pathway-summary-provider.js";

export function createPathwaySummaryProvider(
  env: NodeJS.ProcessEnv = process.env,
): PathwaySummaryProvider {
  const mode = env.INTERPRET_PROVIDER?.trim().toLowerCase();
  if (mode === "fixture") {
    return new FixturePathwaySummaryProvider();
  }
  if (mode === "openai") {
    const config = readOpenAIInterpretConfig(env);
    if (!config) return new UnconfiguredPathwaySummaryProvider();
    return new OpenAIPathwaySummaryProvider(config);
  }
  return new UnconfiguredPathwaySummaryProvider();
}

export { pathwaySummaryResultSchema };
