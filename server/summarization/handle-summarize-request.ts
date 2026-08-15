import {
  pathwaySummaryRequestSchema,
  type PathwaySummaryErrorBody,
  type PathwaySummaryErrorCode,
  type PathwaySummaryHandlerStatus,
} from "../../content/schemas/pathway-summary.js";
import { INTERPRETATION_REQUEST_TIMEOUT_MS } from "../interpretation/types.js";
import {
  ProviderTimeoutError,
  ProviderUnavailableError,
} from "../interpretation/providers/interpretation-provider.js";
import { createPathwaySummaryProvider } from "./create-summary-provider.js";
import { loadPathwaySummarySource } from "./load-pathway-summary-source.js";

export interface SummarizeHandlerSuccess {
  status: 200;
  body: {
    summary: Awaited<
      ReturnType<ReturnType<typeof createPathwaySummaryProvider>["summarize"]>
    >;
  };
}

export interface SummarizeHandlerFailure {
  status: Exclude<PathwaySummaryHandlerStatus, 200>;
  body: PathwaySummaryErrorBody;
}

export type SummarizeHandlerResponse =
  SummarizeHandlerSuccess | SummarizeHandlerFailure;

function failure(
  status: SummarizeHandlerFailure["status"],
  error: PathwaySummaryErrorCode,
): SummarizeHandlerFailure {
  return { status, body: { error } };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new ProviderTimeoutError()), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function handleSummarizePathwayRequest(
  method: string,
  rawBody: unknown,
  env: NodeJS.ProcessEnv = process.env,
): Promise<SummarizeHandlerResponse> {
  if (method !== "POST") {
    return failure(405, "method_not_allowed");
  }

  const parsedRequest = pathwaySummaryRequestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    return failure(400, "invalid_request");
  }

  const source = loadPathwaySummarySource(
    parsedRequest.data.pathwayId,
    parsedRequest.data.locale,
  );
  if (!source) {
    return failure(404, "pathway_not_found");
  }

  const provider = createPathwaySummaryProvider(env);
  try {
    const summary = await withTimeout(
      provider.summarize(source),
      INTERPRETATION_REQUEST_TIMEOUT_MS,
    );
    return { status: 200, body: { summary } };
  } catch (error) {
    if (error instanceof ProviderUnavailableError) {
      return failure(503, "provider_unavailable");
    }
    if (error instanceof ProviderTimeoutError) {
      return failure(504, "provider_timeout");
    }
    if (error instanceof Error && error.message.includes("validation")) {
      return failure(503, "validation_failed");
    }
    return failure(500, "internal_error");
  }
}
