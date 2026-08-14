import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ResolvedResource } from "../../../content/schemas/content";
import { PublisherLine } from "./PublisherLine";

interface ResourceLinkProps {
  resource: ResolvedResource;
}

export function ResourceLink({ resource }: ResourceLinkProps) {
  const { t } = useTranslation();

  return (
    <article className="border-b border-[var(--color-border)] pb-6 last:border-b-0 last:pb-0">
      <h4 className="type-item-title mt-0 text-[var(--color-text-primary)]">
        {resource.title}
      </h4>
      <p className="text-reading type-support mt-2 text-[var(--color-text-secondary)]">
        {resource.description}
      </p>
      <p className="type-support mt-2 text-[var(--color-text-muted)]">
        {t("resource.recommendedForStep")}
      </p>
      <div className="mt-3">
        <PublisherLine
          publisher={resource.publisher}
          publisherType={resource.publisherType}
        />
      </div>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-secondary mt-4 px-4 py-2"
      >
        <span className="inline-flex items-center gap-2">
          {t("resource.openResource")}
          <ExternalLink size={16} aria-hidden="true" />
        </span>
        <span className="sr-only">
          {t("resource.externalLink")}: {resource.title}
        </span>
      </a>
    </article>
  );
}
