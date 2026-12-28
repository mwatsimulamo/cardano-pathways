import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  mergeUserContext,
  saveUserContext,
} from "@/domain/navigation/user-context-session";
import type { PathwaySpecializationChoice } from "@/integrations/git-content/pathway-specialization-types";
import type { SupportedLocale } from "../../../content/schemas/content";
import { StepResourceCard } from "@/shared/ui/StepResourceCard";

interface SpecializationChoicePanelProps {
  choice: PathwaySpecializationChoice;
  locale: SupportedLocale;
}

function pathwayHref(slug: string, entryStepId?: string): string {
  return entryStepId ? `/pathways/${slug}/${entryStepId}` : `/pathways/${slug}`;
}

export function SpecializationChoicePanel({
  choice,
  locale,
}: SpecializationChoicePanelProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const copy =
    contentRepository.getSpecializationChoiceCopy(locale)?.[choice.questionId];

  const handleTrackSelect = (optionId: string, pathwayId?: string) => {
    const nextContext = mergeUserContext({ specializationTrack: optionId });
    saveUserContext(nextContext);
    if (!pathwayId) return;
    const target = contentRepository.getPathwayById(pathwayId, locale);
    if (!target) return;
    navigate(
      pathwayHref(
        target.slug,
        contentRepository.resolveEntryStepId(pathwayId, nextContext),
      ),
    );
  };

  return (
    <section
      aria-labelledby="specialization-choice-heading"
      className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6"
    >
      <h2
        id="specialization-choice-heading"
        className="type-item-title text-[var(--color-text-primary)]"
      >
        {copy?.question ?? t("pathway.specializationQuestion")}
      </h2>
      <p className="type-support mt-2 text-[var(--color-text-secondary)]">
        {copy?.hint ?? t("pathway.specializationHint")}
      </p>
      <ul className="mt-4 grid gap-3 p-0 list-none sm:grid-cols-2">
        {choice.options.map((option) => {
          const label = copy?.options?.[option.id] ?? option.id;
          if (option.pathwayId) {
            return (
              <li key={option.id}>
                <button
                  type="button"
                  onClick={() => handleTrackSelect(option.id, option.pathwayId)}
                  className="surface-card w-full rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4 text-left transition-colors hover:border-[var(--color-brand-text)]"
                >
                  <span className="type-body font-bold text-[var(--color-text-primary)]">
                    {label}
                  </span>
                </button>
              </li>
            );
          }

          if (option.ecosystemResourceIds.length > 0) {
            const resources = contentRepository.getResourcesByIds(
              option.ecosystemResourceIds,
              locale,
            );
            return (
              <li key={option.id} className="sm:col-span-2">
                <p className="type-body font-bold text-[var(--color-text-primary)]">
                  {label}
                </p>
                <ul className="mt-3 grid gap-4 p-0 list-none sm:grid-cols-2">
                  {resources.map((resource) => (
                    <li key={resource.id} className="min-h-full">
                      <StepResourceCard resource={resource} />
                    </li>
                  ))}
                </ul>
              </li>
            );
          }

          return null;
        })}
      </ul>
    </section>
  );
}
