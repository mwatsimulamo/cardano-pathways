import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ResolvedResource } from "../../../content/schemas/content";
import { PublisherLine } from "./PublisherLine";

interface StepResourceCardProps {
  resource: ResolvedResource;
  variant?: "card" | "row";
}

export function StepResourceCard({ resource, variant = "row" }: StepResourceCardProps) {
  if (variant === "card") {
    return (
      <article className="surface-card flex h-full flex-col p-5 sm:p-6">
        <StepResourceCardContent resource={resource} />
      </article>
    );
  }

  return (
    <article className="py-5 first:pt-0 last:pb-0">
      <StepResourceCardContent resource={resource} />
    </article>
  );
}

function StepResourceCardContent({ resource }: { resource: ResolvedResource }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 flex-1">
        <h3 className="type-body font-bold text-[var(--color-text-primary)]">
          {resource.title}
        </h3>
        <p className="text-reading type-support mt-2 text-[var(--color-text-secondary)]">
          {resource.description}
        </p>
        <div className="mt-3">
          <PublisherLine
            publisher={resource.publisher}
            publisherType={resource.publisherType}
          />
        </div>
      </div>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-secondary inline-flex shrink-0 items-center justify-center gap-2 self-start no-underline"
      >
        {t("resource.openResource")}
        <ExternalLink size={16} aria-hidden="true" />
        <span className="sr-only">
          {t("resource.externalLink")}: {resource.title}
        </span>
      </a>
    </div>
  );
}
