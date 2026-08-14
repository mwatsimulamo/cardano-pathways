import type { Plugin } from "vite";
import { handleInterpretRequest } from "./server/interpretation/handle-interpret-request";
import { INTERPRETATION_MAX_BODY_BYTES } from "./server/interpretation/types";

export function interpretApiDevPlugin(): Plugin {
  return {
    name: "interpret-api-dev",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/interpret")) {
          next();
          return;
        }

        try {
          const chunks: Buffer[] = [];
          await new Promise<void>((resolve, reject) => {
            req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
            req.on("end", () => resolve());
            req.on("error", reject);
          });

          const rawBody = Buffer.concat(chunks);
          if (rawBody.length > INTERPRETATION_MAX_BODY_BYTES) {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "invalid_request" }));
            return;
          }

          let body: unknown = undefined;
          if (rawBody.length > 0) {
            body = JSON.parse(rawBody.toString("utf-8"));
          }

          const result = await handleInterpretRequest(req.method ?? "GET", body);
          res.statusCode = result.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(result.body));
        } catch {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "internal_error" }));
        }
      });
    },
  };
}
