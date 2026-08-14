import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { registeredLocaleCodes, sourceLocale } from "@/app/locale-registry";

const uiModules = import.meta.glob("../../content/locales/*/ui.json", {
  eager: true,
  import: "default",
}) as Record<string, Record<string, unknown>>;

const resources: Record<string, { translation: Record<string, unknown> }> = {};

for (const [path, translation] of Object.entries(uiModules)) {
  const match = path.match(/locales\/([^/]+)\/ui\.json$/);
  if (!match) continue;

  const code = match[1];
  if (!registeredLocaleCodes.includes(code)) continue;

  resources[code] = { translation };
}

const storedLocale =
  typeof window !== "undefined"
    ? window.localStorage.getItem("cardano-pathways-locale")
    : null;

const initialLocale =
  storedLocale && registeredLocaleCodes.includes(storedLocale)
    ? storedLocale
    : sourceLocale;

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLocale,
  fallbackLng: sourceLocale,
  supportedLngs: registeredLocaleCodes,
  interpolation: {
    escapeValue: false,
  },
});

function syncDocumentLanguage(locale: string) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale.split("-")[0];
  }
}

syncDocumentLanguage(initialLocale);

i18n.on("languageChanged", (locale) => {
  syncDocumentLanguage(locale);
  if (typeof window !== "undefined") {
    window.localStorage.setItem("cardano-pathways-locale", locale);
  }
});

export type { AppLocale } from "@/app/locale-registry";
export { registeredLanguages, sourceLocale } from "@/app/locale-registry";

export default i18n;
