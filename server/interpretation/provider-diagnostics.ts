export type ProviderDiagnosticEvent =
  | "provider_request_started"
  | "provider_request_succeeded"
  | "provider_request_failed";

export interface ProviderDiagnosticPayload {
  provider: string;
  model?: string;
  latencyMs?: number;
  promptTokens?: number;
  completionTokens?: number;
  reason?: string;
}

const isDev = process.env.NODE_ENV !== "production";

export function logProviderDiagnostic(
  event: ProviderDiagnosticEvent,
  payload: ProviderDiagnosticPayload,
): void {
  if (!isDev) return;
  console.info(`[interpretation:${event}]`, payload);
}
