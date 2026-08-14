import type { InterpretApiLocale } from "../types";
import type { InterpretationProvider } from "./interpretation-provider";
import { ProviderUnavailableError } from "./interpretation-provider";

export class UnconfiguredInterpretationProvider implements InterpretationProvider {
  async interpret(_text: string, _locale: InterpretApiLocale): Promise<never> {
    void _text;
    void _locale;
    throw new ProviderUnavailableError();
  }
}
