import type { InterpretationResult } from "../../../content/schemas/interpretation.js";
import type { InterpretApiLocale } from "../types.js";

export interface InterpretationProvider {
  interpret(text: string, locale: InterpretApiLocale): Promise<InterpretationResult>;
}

export class ProviderUnavailableError extends Error {
  constructor(message = "Interpretation provider is not configured") {
    super(message);
    this.name = "ProviderUnavailableError";
  }
}

export class ProviderTimeoutError extends Error {
  constructor(message = "Interpretation provider timed out") {
    super(message);
    this.name = "ProviderTimeoutError";
  }
}

export class ProviderApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProviderApiError";
  }
}
