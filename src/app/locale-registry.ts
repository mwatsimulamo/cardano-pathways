import { parse as parseYaml } from "yaml";
import { z } from "zod";

const languageEntrySchema = z.object({
  code: z.string().min(2),
  nativeLabel: z.string().min(1),
});

const languagesFileSchema = z.object({
  source: z.string().min(2),
  languages: z.array(languageEntrySchema).min(1),
});

const languagesRaw = import.meta.glob("../../content/locales/languages.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const parsedLanguages = languagesFileSchema.parse(
  parseYaml(Object.values(languagesRaw)[0]),
);

export const sourceLocale = parsedLanguages.source;
export type AppLocale = string;

export interface RegisteredLanguage {
  code: string;
  nativeLabel: string;
}

export const registeredLanguages: RegisteredLanguage[] = parsedLanguages.languages;

export const registeredLocaleCodes = registeredLanguages.map(
  (language) => language.code,
);

export function isRegisteredLocale(code: string): boolean {
  return registeredLocaleCodes.includes(code);
}

export function getLanguageLabel(code: string): string {
  return (
    registeredLanguages.find((language) => language.code === code)?.nativeLabel ?? code
  );
}

export function resolveContentLocale(locale: string): string {
  return isRegisteredLocale(locale) ? locale : sourceLocale;
}
