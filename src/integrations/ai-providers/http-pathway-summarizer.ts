import type { PathwaySummaryResult } from "../../../content/schemas/pathway-summary";
import { pathwaySummaryResultSchema } from "../../../content/schemas/pathway-summary";
import { resolveInterpretApiLocale } from "../../../server/interpretation/types";

export class PathwaySummaryError extends Error {
  constructor(public readonly code: string) {
    super(code);
    this.name = "PathwaySummaryError";
  }
}

export async function requestPathwaySummary(
  pathwayId: string,
  locale: string,
  fetchImpl: typeof fetch = fetch,
): Promise<PathwaySummaryResult> {
  const response = await fetchImpl("/api/summarize-pathway", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pathwayId,
      locale: resolveInterpretApiLocale(locale),
    }),
  });

  const payload = (await response.json()) as {
    summary?: unknown;
    error?: string;
  };

  if (!response.ok) {
    throw new PathwaySummaryError(payload.error ?? "internal_error");
  }

  const parsed = pathwaySummaryResultSchema.safeParse(payload.summary);
  if (!parsed.success) {
    throw new PathwaySummaryError("validation_failed");
  }

  return parsed.data;
}
