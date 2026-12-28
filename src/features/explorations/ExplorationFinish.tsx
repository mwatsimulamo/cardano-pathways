import { ArrowRight, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { contentRepository } from "@/integrations/git-content/loader";
import type { Exploration } from "../../../content/schemas/exploration";

interface ExplorationFinishProps {
  exploration: Exploration;
  title: string;
  onRestart: () => void;
}

export function ExplorationFinish({
  exploration,
  title,
  onRestart,
}: ExplorationFinishProps) {
  const { t, i18n } = useTranslation();
  const [copyResult, setCopyResult] = useState<"copied" | "copyFailed" | null>(null);
  const [resource] = contentRepository.getResourcesByIds(
    [exploration.realStepResourceId],
    i18n.language,
  );
  const nextPathway = contentRepository.getPathwayById(
    exploration.nextPathwayId,
    i18n.language,
  );

  const copy = async () => {
    const notes = exploration.stops.map((stop) => `- ${stop.note}`).join("\n");
    try {
      await navigator.clipboard.writeText(
        `${t("exploration.notebook")} · ${title}\n\n${notes}\n\n${window.location.href}`,
      );
      setCopyResult("copied");
    } catch {
      setCopyResult("copyFailed");
    }
  };

  return (
    <>
      <p className="type-body mt-3 mb-7 text-[var(--color-text-secondary)]">
        {t("exploration.finishedLead")}
      </p>
      <ol className="route-stops">
        {exploration.stops.map((stop) => (
          <li key={stop.id} className="route-stops__stop">
            <span className="block text-[var(--color-text-secondary)]">
              {stop.question}
            </span>
            <span className="type-body mt-1 block font-semibold">{stop.note}</span>
          </li>
        ))}
      </ol>
      <div className="scene-actions">
        <button type="button" className="btn-secondary" onClick={() => void copy()}>
          {t("exploration.copy")}
        </button>
        <button type="button" className="text-button" onClick={onRestart}>
          {t("exploration.restart")}
        </button>
      </div>
      <p className="type-support mt-2 mb-0" aria-live="polite">
        {copyResult ? t(`exploration.${copyResult}`) : null}
      </p>

      <div className="mt-8 grid gap-6 border-t border-[var(--color-border)] pt-8 sm:grid-cols-2">
        {resource ? (
          <div>
            <h2 className="type-item-title">{t("exploration.realStepTitle")}</h2>
            <p className="type-support mt-2">{exploration.realStep}</p>
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 font-semibold text-[var(--line-ink)] underline underline-offset-4"
            >
              {t("exploration.officialPage", { publisher: resource.publisher })}
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        ) : null}
        {nextPathway ? (
          <div>
            <h2 className="type-item-title">{t("exploration.continueTitle")}</h2>
            <p className="type-support mt-2">{nextPathway.description}</p>
            <Link
              to={`/pathways/${nextPathway.slug}`}
              className="mt-3 inline-flex items-center gap-1.5 font-semibold text-[var(--line-ink)] underline underline-offset-4"
            >
              {nextPathway.title}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </>
  );
}
