import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ResolvedResource } from "../../../content/schemas/content";

interface StepResourceCardProps {
  resource: ResolvedResource;
  variant?: "card" | "row" | "pathway" | "compact" | "pathway-tile";
}

function formatResourceType(type: string): string {
  if (!type) return "";
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function StepResourceCard({ resource, variant = "row" }: StepResourceCardProps) {
  if (variant === "pathway-tile") {
    return (
      <article className="pathway-resource-tile">
        <StepResourceCardTileContent resource={resource} />
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="pathway-resource-tile">
        <StepResourceCardTileContent resource={resource} />
      </article>
    );
  }

  if (variant === "pathway") {
    return (
      <article className="pathway-resource-card">
        <StepResourceCardPathwayContent resource={resource} />
      </article>
    );
  }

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

function StepResourceCardTileContent({ resource }: { resource: ResolvedResource }) {
  const { t } = useTranslation();
  const typeLabel = t(`resource.types.${resource.type}`, {
    defaultValue: formatResourceType(resource.type),
  });
  const accessibleLabel = `${resource.title} (${t("resource.externalLink")})`;

  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="pathway-resource-tile__link group"
      aria-label={accessibleLabel}
    >
      <div className="pathway-resource-tile__head">
        <span className="pathway-resource-tile__type type-meta">{typeLabel}</span>
        <ExternalLink
          size={14}
          aria-hidden="true"
          className="pathway-resource-tile__icon"
        />
      </div>
      <p className="pathway-resource-tile__title type-body font-semibold">
        {resource.title}
      </p>
      <p className="pathway-resource-tile__source type-meta">{resource.publisher}</p>
      <p className="pathway-resource-tile__description type-support">
        {resource.description}
      </p>
    </a>
  );
}

function StepResourceCardPathwayContent({ resource }: { resource: ResolvedResource }) {
  const { t } = useTranslation();

  return (
    <div className="pathway-resource-card__inner">
      <p className="pathway-resource-card__type type-meta text-[var(--color-text-muted)]">
        {resource.type}
      </p>
      <h3 className="pathway-resource-card__title type-item-title text-[var(--color-text-primary)]">
        {resource.title}
      </h3>
      <p className="pathway-resource-card__description pathway-reading-prose type-support mt-3 text-[var(--color-text-secondary)]">
        {resource.description}
      </p>
      <div className="pathway-resource-card__publisher mt-4 type-meta text-[var(--color-text-muted)]">
        {resource.publisher}
      </div>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="pathway-resource-card__link btn-secondary mt-5 inline-flex items-center gap-2 no-underline"
        aria-label={`${resource.title} (${t("resource.externalLink")})`}
      >
        {t("resource.openResource")}
        <ExternalLink size={16} aria-hidden="true" />
      </a>
    </div>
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
        <p className="pathway-reading-prose text-reading type-support mt-2 text-[var(--color-text-secondary)]">
          {resource.description}
        </p>
        <p className="type-meta mt-3 text-[var(--color-text-muted)]">
          {resource.publisher}
        </p>
      </div>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-secondary inline-flex shrink-0 items-center justify-center gap-2 self-start no-underline"
        aria-label={`${resource.title} (${t("resource.externalLink")})`}
      >
        {t("resource.openResource")}
        <ExternalLink size={16} aria-hidden="true" />
      </a>
    </div>
  );
}
