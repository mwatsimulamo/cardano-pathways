import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ResolvedResource } from "../../../content/schemas/content";
import { PublisherLine } from "./PublisherLine";

interface StepResourceCardProps {
  resource: ResolvedResource;
}

export function StepResourceCard({ resource }: StepResourceCardProps) {
  const { t } = useTranslation();

  return (
    <article className="surface-card flex h-full flex-col p-5 sm:p-6">
      <h3 className="type-body font-bold text-[var(--color-text-primary)]">{resource.title}</h3>
      <p className="text-reading type-support mt-2 flex-1 text-[var(--color-text-secondary)]">
        {resource.description}
      </p>
      <div className="mt-4 border-t border-[var(--color-border)] pt-4">
        <PublisherLine publisher={resource.publisher} publisherType={resource.publisherType} />
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 no-underline sm:w-auto"
        >
          {t("resource.openResource")}
          <ExternalLink size={16} aria-hidden="true" />
          <span className="sr-only">
            {t("resource.externalLink")}: {resource.title}
          </span>
        </a>
      </div>
    </article>
  );
}
