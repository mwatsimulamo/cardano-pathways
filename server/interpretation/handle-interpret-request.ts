import { interpretationResultSchema } from "../../content/schemas/interpretation.js";
import {
  interpretApiRequestSchema,
  INTERPRETATION_REQUEST_TIMEOUT_MS,
  type InterpretApiErrorBody,
  type InterpretApiErrorCode,
} from "./types.js";
import { createInterpretationProvider } from "./providers/create-provider.js";
import {
  ProviderTimeoutError,
  ProviderUnavailableError,
} from "./providers/interpretation-provider.js";
import { getProviderFailureReason } from "./openai/map-openai-error.js";
import { logProviderDiagnostic } from "./provider-diagnostics.js";

export interface InterpretHandlerSuccess {
  status: 200;
  body: { interpretation: ReturnType<typeof interpretationResultSchema.parse> };
}

export interface InterpretHandlerFailure {
  status: 400 | 405 | 503 | 504 | 500;
  body: InterpretApiErrorBody;
}

export type InterpretHandlerResponse =
  InterpretHandlerSuccess | InterpretHandlerFailure;

function failure(
  status: InterpretHandlerFailure["status"],
  error: InterpretApiErrorCode,
): InterpretHandlerFailure {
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

export async function handleInterpretRequest(
  method: string,
  rawBody: unknown,
  env: NodeJS.ProcessEnv = process.env,
): Promise<InterpretHandlerResponse> {
  if (method !== "POST") {
    return failure(405, "method_not_allowed");
  }

  const parsedRequest = interpretApiRequestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    return failure(400, "invalid_request");
  }

  const provider = createInterpretationProvider(env);

  try {
    const rawInterpretation = await withTimeout(
      provider.interpret(parsedRequest.data.text, parsedRequest.data.locale),
      INTERPRETATION_REQUEST_TIMEOUT_MS,
    );

    const validated = interpretationResultSchema.safeParse(rawInterpretation);
    if (!validated.success) {
      logProviderDiagnostic("provider_request_failed", {
        provider: env.INTERPRET_PROVIDER?.trim().toLowerCase() ?? "unconfigured",
        reason: "validation_failed",
      });
      return failure(503, "validation_failed");
    }

    return {
      status: 200,
      body: { interpretation: validated.data },
    };
  } catch (error) {
    if (error instanceof ProviderUnavailableError) {
      logProviderDiagnostic("provider_request_failed", {
        provider: env.INTERPRET_PROVIDER?.trim().toLowerCase() ?? "unconfigured",
        reason: getProviderFailureReason(error),
      });
      return failure(503, "provider_unavailable");
    }
    if (error instanceof ProviderTimeoutError) {
      logProviderDiagnostic("provider_request_failed", {
        provider: env.INTERPRET_PROVIDER?.trim().toLowerCase() ?? "unconfigured",
        reason: "timeout",
      });
      return failure(504, "provider_timeout");
    }
    logProviderDiagnostic("provider_request_failed", {
      provider: env.INTERPRET_PROVIDER?.trim().toLowerCase() ?? "unconfigured",
      reason: getProviderFailureReason(error),
    });
    return failure(500, "internal_error");
  }
}
