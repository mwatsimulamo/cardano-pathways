import { type FormEvent, useId } from "react";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";

interface IntentFieldProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  resultSummary?: string;
}

export function IntentField({ value, onChange, onSubmit, resultSummary }: IntentFieldProps) {
  const { t } = useTranslation();
  const statusId = useId();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className="relative" onSubmit={handleSubmit}>
      <Search
        size={20}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--color-text-muted)]"
      />
      <input
        id="intent-input"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("discovery.intentPlaceholder")}
        aria-label={t("discovery.intentPlaceholder")}
        aria-describedby={statusId}
        className="intent-field-input w-full rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] py-4 pr-14 pl-12 type-body text-[var(--color-text-primary)] shadow-[0_1px_3px_rgba(0,0,0,0.04)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:outline-none"
      />
      <button
        type="submit"
        className="sr-only focus:not-sr-only focus:absolute focus:top-1/2 focus:right-4 focus:-translate-y-1/2 focus:rounded-full focus:bg-[var(--color-brand)] focus:px-3 focus:py-1 focus:text-white"
      >
        {t("discovery.submitIntent")}
      </button>
      <p id={statusId} className="sr-only" aria-live="polite">
        {resultSummary ?? t("discovery.intentHint")}
      </p>
    </form>
  );
}
