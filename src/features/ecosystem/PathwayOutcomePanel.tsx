import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  loadUserContext,
  mergeUserContext,
} from "@/domain/navigation/user-context-session";
import type { SupportedLocale } from "../../../content/schemas/content";

interface PathwayOutcomePanelProps {
  pathwayId: string;
  locale: SupportedLocale;
  variant?: "interactive" | "explore";
}

function pathwayHref(slug: string, entryStepId?: string): string {
  return entryStepId ? `/pathways/${slug}/${entryStepId}` : `/pathways/${slug}`;
}

export function PathwayOutcomePanel({
  pathwayId,
  locale,
  variant = "interactive",
}: PathwayOutcomePanelProps) {
  const { t } = useTranslation();
  const outcome = contentRepository.getPathwayOutcome(pathwayId);
  const copy = contentRepository.getPathwayOutcomeCopy(locale)?.pathways[pathwayId];
  const directionLabels = contentRepository.getDirectionLabels(locale);
  const baseUserContext = useMemo(
    () => mergeUserContext({ completedFoundation: true, ...loadUserContext() }),
    [],
  );

  const suggestedPathways = useMemo(() => {
    if (!outcome) return [];
    const published = new Set(contentRepository.getPublishedPathwayIds());
    return outcome.suggestedPathwayIds
      .filter((id) => published.has(id))
      .map((id) => contentRepository.getPathwayById(id, locale))
      .filter((pathway): pathway is NonNullable<typeof pathway> => pathway != null);
  }, [outcome, locale]);

  if (!outcome) return null;

  return (
    <section
      aria-labelledby="pathway-outcome-heading"
      className="pathway-outcome-panel mt-10 pt-2"
    >
      <h2
        id="pathway-outcome-heading"
        className="pathway-outcome-panel__title type-section-title text-[var(--color-text-primary)]"
      >
        {copy?.whereNext ?? t("pathway.outcomeWhereNext")}
      </h2>
      {variant === "interactive" ? (
        <p className="pathway-reading-prose type-body mt-4 text-[var(--color-text-secondary)]">
          {copy?.chooseHint ?? t("pathway.outcomeChooseHint")}
        </p>
      ) : null}

      {suggestedPathways.length > 0 && (
        <ul className="pathway-outcome-cards mt-6 grid gap-4 p-0 list-none sm:grid-cols-2">
          {suggestedPathways.map((pathway) => (
            <li key={pathway.id}>
              <Link
                to={pathwayHref(
                  pathway.slug,
                  contentRepository.resolveEntryStepId(pathway.id, baseUserContext),
                )}
                className="pathway-outcome-card block no-underline"
              >
                <span className="pathway-outcome-card__title type-body font-bold text-[var(--color-text-primary)]">
                  {pathway.title}
                </span>
                <span className="pathway-outcome-card__description type-support mt-1 block text-[var(--color-text-secondary)]">
                  {pathway.description}
                </span>
                <span className="pathway-outcome-card__action type-body mt-3 inline-flex items-center gap-1 font-semibold text-[var(--color-brand-text)]">
                  {t("pathway.reading.explore")}
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {outcome.suggestedDirectionIds.length > 0 && (
        <ul className="pathway-outcome-cards mt-6 grid gap-4 p-0 list-none sm:grid-cols-2">
          {outcome.suggestedDirectionIds.map((directionId) => {
            const label = directionLabels[directionId];
            return (
              <li key={directionId}>
                <Link
                  to={`/pathways?direction=${directionId}`}
                  className="pathway-outcome-card block no-underline"
                >
                  <span className="pathway-outcome-card__eyebrow type-label text-[var(--color-text-muted)]">
                    {label?.title ?? directionId}
                  </span>
                  <span className="pathway-outcome-card__description type-support mt-1 block text-[var(--color-text-secondary)]">
                    {label?.shortDescription}
                  </span>
                  <span className="pathway-outcome-card__action type-body mt-3 inline-flex items-center gap-1 font-semibold text-[var(--color-brand-text)]">
                    {t("pathway.reading.explore")}
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
