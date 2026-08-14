export const OPENAI_API_KEY_ENV = "OPENAI_API_KEY";
export const OPENAI_INTERPRET_MODEL_ENV = "OPENAI_INTERPRET_MODEL";
export const DEFAULT_OPENAI_INTERPRET_MODEL = "gpt-5.4-nano";

export interface OpenAIInterpretConfig {
  apiKey: string;
  model: string;
}

export function readOpenAIInterpretConfig(
  env: NodeJS.ProcessEnv = process.env,
): OpenAIInterpretConfig | null {
  const apiKey = env[OPENAI_API_KEY_ENV]?.trim();
  if (!apiKey) return null;

  const model =
    env[OPENAI_INTERPRET_MODEL_ENV]?.trim() || DEFAULT_OPENAI_INTERPRET_MODEL;
  return { apiKey, model };
}

export function isOpenAIProviderRequested(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env.INTERPRET_PROVIDER?.trim().toLowerCase() === "openai";
}
