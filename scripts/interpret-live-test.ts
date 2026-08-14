import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { InterpretationResult } from "../content/schemas/interpretation";
import { loadLocalEnvFiles } from "../server/interpretation/load-server-env";
import { handleInterpretRequest } from "../server/interpretation/handle-interpret-request";
import { readOpenAIInterpretConfig } from "../server/interpretation/openai/config";

loadLocalEnvFiles();
process.env.INTERPRET_PROVIDER = process.env.INTERPRET_PROVIDER?.trim() || "openai";

interface LiveCase {
  locale: "en" | "fr";
  text: string;
}

const cases: LiveCase[] = [
  {
    locale: "en",
    text: "I'm a React developer and I want to start building on Cardano.",
  },
  {
    locale: "fr",
    text: "J'ai déjà des ADA et je voudrais comprendre comment les staker.",
  },
  {
    locale: "fr",
    text: "Je crée des vidéos sur Cardano et je voudrais contribuer.",
  },
  {
    locale: "en",
    text: "I want to become an SPO.",
  },
  {
    locale: "en",
    text: "Book me a flight.",
  },
];

async function main() {
  const config = readOpenAIInterpretConfig(process.env);
  if (!config) {
    console.error(
      "Missing OPENAI_API_KEY. Set INTERPRET_PROVIDER=openai and OPENAI_API_KEY in .env.local.",
    );
    process.exit(1);
  }

  console.log(`Model: ${config.model}\n`);

  const results: Array<LiveCase & { interpretation: InterpretationResult }> = [];

  for (const liveCase of cases) {
    console.log("=".repeat(72));
    console.log(`INPUT (${liveCase.locale}): ${liveCase.text}`);

    const response = await handleInterpretRequest("POST", {
      text: liveCase.text,
      locale: liveCase.locale,
    });

    if (response.status !== 200) {
      console.error("→ API error:", response.body);
      process.exit(1);
    }

    const interpretation = response.body.interpretation;
    console.log("→ OpenAI interpretation:", JSON.stringify(interpretation, null, 2));
    results.push({ ...liveCase, interpretation });
    console.log();
  }

  const cacheDir = join(process.cwd(), ".cache");
  mkdirSync(cacheDir, { recursive: true });
  const resultsPath = join(cacheDir, "interpret-live-results.json");
  writeFileSync(resultsPath, JSON.stringify(results, null, 2));

  console.log("Running PathwayMatcher step via Vitest…\n");
  const matcherRun = spawnSync(
    "npx",
    ["vitest", "run", "--config", "vitest.matcher.config.ts"],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        LIVE_INTERPRET_RESULTS_PATH: resultsPath,
      },
      shell: true,
    },
  );

  if (matcherRun.status !== 0) {
    process.exit(matcherRun.status ?? 1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
