/**
 * Manual OpenAI interpretation evaluation (NOT run in CI).
 *
 * Usage:
 *   INTERPRET_PROVIDER=openai OPENAI_API_KEY=sk-... OPENAI_INTERPRET_MODEL=gpt-5.4-nano npx tsx scripts/interpret-eval.ts
 *   INTERPRET_PROVIDER=openai OPENAI_API_KEY=sk-... OPENAI_INTERPRET_MODEL=gpt-5.4-mini npx tsx scripts/interpret-eval.ts
 *
 * Compare taxonomy accuracy, ambiguity detection, FR quality, latency, and token usage across models.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadLocalEnvFiles } from "../server/interpretation/load-server-env";
import { createInterpretationProvider } from "../server/interpretation/providers/create-provider";
import { readOpenAIInterpretConfig } from "../server/interpretation/openai/config";
import type { InterpretationResult } from "../content/schemas/interpretation";

interface EvalCase {
  id: string;
  locale: "en" | "fr";
  text: string;
  expected: Partial<InterpretationResult>;
  acceptableAnyOf?: Partial<InterpretationResult>[];
  mustNotInclude?: string[];
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const datasetPath = join(
  __dirname,
  "../server/interpretation/openai/eval-dataset.json",
);
const cases = JSON.parse(readFileSync(datasetPath, "utf-8")) as EvalCase[];

function matchesPartial(
  actual: InterpretationResult,
  expected: Partial<InterpretationResult>,
): boolean {
  for (const [key, value] of Object.entries(expected)) {
    const actualValue = actual[key as keyof InterpretationResult];
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      if (JSON.stringify(actualValue) !== JSON.stringify(value)) return false;
    } else if (actualValue !== value) {
      return false;
    }
  }
  return true;
}

function runCase(
  provider: ReturnType<typeof createInterpretationProvider>,
  evalCase: EvalCase,
) {
  const started = Date.now();
  return provider.interpret(evalCase.text, evalCase.locale).then((result) => ({
    evalCase,
    result,
    latencyMs: Date.now() - started,
  }));
}

async function main() {
  loadLocalEnvFiles();
  const config = readOpenAIInterpretConfig();
  if (!config) {
    console.error(
      "Missing OPENAI_API_KEY. Set INTERPRET_PROVIDER=openai and OPENAI_API_KEY.",
    );
    process.exit(1);
  }

  process.env.INTERPRET_PROVIDER = "openai";
  const provider = createInterpretationProvider(process.env);
  const model = config.model;

  console.log(`Running ${cases.length} eval cases with model=${model}\n`);

  let passed = 0;
  let failed = 0;
  let totalLatency = 0;

  for (const evalCase of cases) {
    const { result, latencyMs } = await runCase(provider, evalCase);
    totalLatency += latencyMs;

    const forbidden = evalCase.mustNotInclude ?? [];
    const hasForbidden = forbidden.some(
      (key) => key in result && (result as Record<string, unknown>)[key] !== undefined,
    );

    const expectedOk = matchesPartial(result, evalCase.expected);
    const altOk =
      evalCase.acceptableAnyOf?.some((alt) => matchesPartial(result, alt)) ?? false;
    const ok =
      !hasForbidden &&
      (expectedOk || altOk || Object.keys(evalCase.expected).length === 0);

    if (ok) {
      passed += 1;
      console.log(`✓ ${evalCase.id} (${latencyMs}ms)`);
    } else {
      failed += 1;
      console.log(`✗ ${evalCase.id} (${latencyMs}ms)`);
      console.log(`  expected: ${JSON.stringify(evalCase.expected)}`);
      if (evalCase.acceptableAnyOf) {
        console.log(`  acceptableAnyOf: ${JSON.stringify(evalCase.acceptableAnyOf)}`);
      }
      console.log(`  actual:   ${JSON.stringify(result)}`);
    }
  }

  console.log(`\nResults: ${passed}/${cases.length} passed, ${failed} failed`);
  console.log(`Average latency: ${Math.round(totalLatency / cases.length)}ms`);
  console.log(`Model: ${model}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
