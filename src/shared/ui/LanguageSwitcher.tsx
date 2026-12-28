import { ChevronDown, Globe } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { registeredLanguages } from "@/app/locale-registry";

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const selectId = useId();
  const current = i18n.language;

  return (
    <div className="relative inline-flex items-center">
      <Globe
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 text-[var(--color-text-muted)]"
      />
      <label htmlFor={selectId} className="sr-only">
        {t("nav.language")}
      </label>
      <select
        id={selectId}
        value={current}
        onChange={(event) => void i18n.changeLanguage(event.target.value)}
        className="type-body min-h-11 min-w-[5.5rem] appearance-none rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-canvas)] py-2 pr-8 pl-9 font-normal text-[var(--color-text-primary)] hover:border-[var(--color-brand-text)] focus:border-[var(--color-brand-text)]"
      >
        {registeredLanguages.map((language) => (
          <option key={language.code} value={language.code}>
            {language.code.toUpperCase()}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 text-[var(--color-text-muted)]"
      />
    </div>
  );
}
