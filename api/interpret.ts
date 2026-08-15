import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleInterpretRequest } from "../server/interpretation/handle-interpret-request.js";
import { INTERPRETATION_MAX_BODY_BYTES } from "../server/interpretation/types.js";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const contentLength = Number(req.headers["content-length"] ?? 0);
  if (contentLength > INTERPRETATION_MAX_BODY_BYTES) {
    res.status(400).json({ error: "invalid_request" });
    return;
  }

  const result = await handleInterpretRequest(req.method ?? "GET", req.body);

  res.status(result.status).json(result.body);
}
