import { loadEnv, type Plugin } from "vite";
import { handleInterpretRequest } from "./server/interpretation/handle-interpret-request";
import { handleSummarizePathwayRequest } from "./server/summarization/handle-summarize-request";
import { INTERPRETATION_MAX_BODY_BYTES } from "./server/interpretation/types";
import { logProviderDiagnostic } from "./server/interpretation/provider-diagnostics";
import { readOpenAIInterpretConfig } from "./server/interpretation/openai/config";

async function readJsonBody(req: import("http").IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => resolve());
    req.on("error", reject);
  });
  const rawBody = Buffer.concat(chunks);
  if (rawBody.length > INTERPRETATION_MAX_BODY_BYTES) {
    throw new Error("body_too_large");
  }
  if (rawBody.length === 0) return undefined;
  return JSON.parse(rawBody.toString("utf-8"));
}

export function interpretApiDevPlugin(): Plugin {
  let serverEnv: NodeJS.ProcessEnv = process.env;

  return {
    name: "interpret-api-dev",
    configResolved(config) {
      const loaded = loadEnv(config.mode, config.envDir, "");
      serverEnv = { ...process.env, ...loaded };

      const mode = serverEnv.INTERPRET_PROVIDER?.trim().toLowerCase();
      if (mode === "openai") {
        const openAiConfig = readOpenAIInterpretConfig(serverEnv);
        logProviderDiagnostic("provider_config", {
          provider: "openai",
          model: openAiConfig?.model,
          apiKeyConfigured: Boolean(openAiConfig),
          reason: openAiConfig ? undefined : "missing_api_key",
        });
      } else if (mode === "fixture") {
        logProviderDiagnostic("provider_config", {
          provider: "fixture",
          apiKeyConfigured: false,
        });
      } else {
        logProviderDiagnostic("provider_config", {
          provider: "unconfigured",
          apiKeyConfigured: false,
          reason: "provider_not_configured",
        });
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split("?")[0];
        if (url !== "/api/interpret" && url !== "/api/summarize-pathway") {
          next();
          return;
        }

        try {
          const body = await readJsonBody(req);
          const result =
            url === "/api/interpret"
              ? await handleInterpretRequest(req.method ?? "GET", body, serverEnv)
              : await handleSummarizePathwayRequest(
                  req.method ?? "GET",
                  body,
                  serverEnv,
                );

          res.statusCode = result.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(result.body));
        } catch (error) {
          if (error instanceof Error && error.message === "body_too_large") {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "invalid_request" }));
            return;
          }
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "internal_error" }));
        }
      });
    },
  };
}
