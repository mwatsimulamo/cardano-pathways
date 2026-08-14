import type { NavigationResult } from "../../../content/schemas/content";

export interface AIProvider {
  readonly name: string;
  isAvailable(): boolean;
  enhanceNavigation(input: string, base: NavigationResult): Promise<NavigationResult>;
}

export class NoOpAIProvider implements AIProvider {
  readonly name = "noop";

  isAvailable(): boolean {
    return false;
  }

  async enhanceNavigation(
    _input: string,
    base: NavigationResult,
  ): Promise<NavigationResult> {
    return base;
  }
}

export const noOpAIProvider = new NoOpAIProvider();
