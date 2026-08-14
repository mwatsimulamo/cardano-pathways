import type { SupportedLocale } from "../../../content/schemas/content";
import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { interpretationResultSchema } from "../../../content/schemas/interpretation";
import {
  INTERPRETATION_REQUEST_TIMEOUT_MS,
  resolveInterpretApiLocale,
} from "../../../server/interpretation/types";
import type { InterpretApiErrorCode } from "../../../server/interpretation/types";
import { logInterpretationDiagnostic } from "./interpretation-diagnostics";

export class HttpInterpretationError extends Error {
  constructor(
    public readonly code: InterpretApiErrorCode | "network_error" | "invalid_response",
    message?: string,
  ) {
    super(message ?? code);
    this.name = "HttpInterpretationError";
  }
}

interface HttpIntentInterpreterOptions {
  endpoint?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class HttpIntentInterpreter {
  private readonly endpoint: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: HttpIntentInterpreterOptions = {}) {
    this.endpoint = options.endpoint ?? "/api/interpret";
    this.timeoutMs = options.timeoutMs ?? INTERPRETATION_REQUEST_TIMEOUT_MS;
    this.fetchImpl = options.fetchImpl ?? ((input, init) => fetch(input, init));
  }

  async interpret(
    input: string,
    locale: SupportedLocale,
  ): Promise<InterpretationResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: input,
          locale: resolveInterpretApiLocale(locale),
        }),
        signal: controller.signal,
      });

      const payload = (await response.json()) as {
        interpretation?: unknown;
        error?: InterpretApiErrorCode;
      };

      if (!response.ok) {
        logInterpretationDiagnostic("interpretation_failed", {
          source: "http",
          status: response.status,
          reason: payload.error ?? "network_error",
        });
        throw new HttpInterpretationError(payload.error ?? "network_error");
      }

      const parsed = interpretationResultSchema.safeParse(payload.interpretation);
      if (!parsed.success) {
        logInterpretationDiagnostic("validation_failed", { source: "http" });
        throw new HttpInterpretationError("invalid_response");
      }

      return parsed.data;
    } catch (error) {
      if (error instanceof HttpInterpretationError) {
        throw error;
      }
      if (error instanceof Error && error.name === "AbortError") {
        throw new HttpInterpretationError("provider_timeout");
      }
      throw new HttpInterpretationError("network_error");
    } finally {
      clearTimeout(timer);
    }
  }
}

export const httpIntentInterpreter = new HttpIntentInterpreter();
