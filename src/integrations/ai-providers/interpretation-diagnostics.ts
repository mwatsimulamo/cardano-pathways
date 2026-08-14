export type InterpretationDiagnosticEvent =
  | "interpretation_started"
  | "interpretation_succeeded"
  | "interpretation_failed"
  | "validation_failed"
  | "fallback_activated";

export interface InterpretationDiagnosticPayload {
  source?: "deterministic" | "http";
  reason?: string;
  status?: number;
}

const isDev = import.meta.env.DEV;

export function logInterpretationDiagnostic(
  event: InterpretationDiagnosticEvent,
  payload: InterpretationDiagnosticPayload = {},
): void {
  if (!isDev) return;
  console.info(`[interpretation:${event}]`, payload);
}
