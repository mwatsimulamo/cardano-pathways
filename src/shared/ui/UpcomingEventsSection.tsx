import { useTranslation } from "react-i18next";

export function UpcomingEventsSection() {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="events-heading"
      className="border-t border-[var(--color-border)] pt-10"
    >
      <h2
        id="events-heading"
        className="text-lg font-bold text-[var(--color-text-primary)]"
      >
        {t("home.eventsHeading")}
      </h2>
      <p className="text-body mt-2 text-sm font-light text-[var(--color-text-secondary)]">
        {t("home.eventsEmpty")}
      </p>
    </section>
  );
}
