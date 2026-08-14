export type ProviderDiagnosticEvent =
  | "provider_config"
  | "provider_request_started"
  | "provider_request_succeeded"
  | "provider_request_failed";

export type ProviderFailureReason =
  | "missing_api_key"
  | "provider_not_configured"
  | "authentication_failed"
  | "insufficient_quota"
  | "unsupported_model"
  | "timeout"
  | "openai_request_failed"
  | "structured_output_validation_failed"
  | "validation_failed"
  | "internal_error";

export interface ProviderDiagnosticPayload {
  provider: string;
  model?: string;
  latencyMs?: number;
  promptTokens?: number;
  completionTokens?: number;
  apiKeyConfigured?: boolean;
  reason?: ProviderFailureReason | string;
}

const isDev = process.env.NODE_ENV !== "production";

export function logProviderDiagnostic(
  event: ProviderDiagnosticEvent,
  payload: ProviderDiagnosticPayload,
): void {
  if (!isDev) return;
  console.info(`[interpretation:${event}]`, payload);
}
