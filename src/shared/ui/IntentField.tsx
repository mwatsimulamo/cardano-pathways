import { type FormEvent, useId } from "react";

import { Search, ArrowRight } from "lucide-react";

import { useTranslation } from "react-i18next";

import { NATURAL_LANGUAGE_INPUT_MAX_LENGTH } from "../../../content/schemas/interpretation";

interface IntentFieldProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  resultSummary?: string;
  interpreting?: boolean;
  disabled?: boolean;
  showProminentSubmit?: boolean;
}

export function IntentField({
  value,
  onChange,
  onSubmit,
  resultSummary,
  interpreting = false,
  disabled = false,
  showProminentSubmit = false,
}: IntentFieldProps) {
  const { t } = useTranslation();

  const statusId = useId();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (disabled || interpreting) return;

    onSubmit();
  };

  const handleChange = (next: string) => {
    onChange(next.slice(0, NATURAL_LANGUAGE_INPUT_MAX_LENGTH));
  };

  const statusMessage = interpreting
    ? t("discovery.interpreting")
    : (resultSummary ?? t("discovery.intentHint"));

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
        onChange={(event) => handleChange(event.target.value)}
        placeholder={t("discovery.intentPlaceholder")}
        aria-label={t("discovery.intentPlaceholder")}
        aria-describedby={statusId}
        aria-busy={interpreting}
        disabled={disabled || interpreting}
        maxLength={NATURAL_LANGUAGE_INPUT_MAX_LENGTH}
        className={`intent-field-input w-full rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] py-4 type-body text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20 disabled:opacity-70 ${
          showProminentSubmit ? "pl-12 pr-16" : "pl-12 pr-14"
        }`}
      />
      <button
        type="submit"
        disabled={disabled || interpreting}
        className={
          showProminentSubmit
            ? "absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-accent)] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            : "sr-only focus:not-sr-only focus:absolute focus:top-1/2 focus:right-4 focus:-translate-y-1/2 focus:rounded-full focus:bg-[var(--color-brand)] focus:px-3 focus:py-1 focus:text-white"
        }
        aria-label={t("discovery.submitIntent")}
      >
        {showProminentSubmit ? (
          <ArrowRight size={18} aria-hidden="true" />
        ) : (
          t("discovery.submitIntent")
        )}
      </button>
      <p id={statusId} className="sr-only" aria-live="polite">
        {statusMessage}
      </p>
    </form>
  );
}
