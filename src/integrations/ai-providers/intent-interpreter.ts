import type { SupportedLocale } from "../../../content/schemas/content";
import type { InterpretationResult } from "../../../content/schemas/interpretation";

export interface IntentInterpreter {
  interpret(input: string, locale: SupportedLocale): Promise<InterpretationResult>;
}

export {
  productionIntentInterpreter as intentInterpreter,
  ProductionIntentInterpreter,
  productionIntentInterpreter,
} from "./production-intent-interpreter";
export {
  HttpIntentInterpreter,
  HttpInterpretationError,
  httpIntentInterpreter,
} from "./http-intent-interpreter";
export {
  HybridIntentInterpreter,
  hybridIntentInterpreter,
} from "./hybrid-intent-interpreter";
export {
  MockIntentInterpreter,
  mockIntentInterpreter,
} from "./mock-intent-interpreter";
export {
  NoOpIntentInterpreter,
  noOpIntentInterpreter,
} from "./noop-intent-interpreter";
export { logInterpretationDiagnostic } from "./interpretation-diagnostics";
export {
  validateInterpretationResult,
  createFallbackInterpretation,
  createNonCardanoInterpretation,
  createProviderUnavailableInterpretation,
} from "./validate-interpretation";
