import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import type { SupportedLocale } from "../../../content/schemas/content";

interface PathwayPrerequisitePanelProps {
  prerequisiteIds: string[];
  locale: SupportedLocale;
}

export function PathwayPrerequisitePanel({
  prerequisiteIds,
  locale,
}: PathwayPrerequisitePanelProps) {
  const { t } = useTranslation();

  const pathways = prerequisiteIds
    .map((id) => contentRepository.getPathwayById(id, locale))
    .filter((pathway): pathway is NonNullable<typeof pathway> => pathway != null);

  if (!pathways.length) return null;

  return (
    <aside
      aria-labelledby="prerequisite-guidance-heading"
      className="mt-8 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-paper)] p-5"
    >
      <h2
        id="prerequisite-guidance-heading"
        className="type-body font-bold text-[var(--color-text-primary)]"
      >
        {t("pathway.prerequisiteGuidanceTitle")}
      </h2>
      <p className="type-support mt-2 text-[var(--color-text-secondary)]">
        {t("pathway.prerequisiteGuidanceHint")}
      </p>
      <ul className="mt-4 grid gap-3 p-0 list-none sm:grid-cols-2">
        {pathways.map((pathway) => (
          <li key={pathway.id}>
            <Link
              to={`/pathways/${pathway.slug}`}
              className="surface-card block rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4 transition-colors hover:border-[var(--color-brand-text)]"
            >
              <span className="type-body font-bold text-[var(--color-text-primary)]">
                {pathway.title}
              </span>
              <span className="type-support mt-1 block text-[var(--color-text-secondary)]">
                {pathway.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
