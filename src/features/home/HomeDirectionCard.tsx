import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { buildPathwayLibraryHref } from "@/domain/pathway-library";

interface HomeDirectionCardProps {
  directionId: string;
  title: string;
  description: string;
  pathwayCount: number;
  hasEcosystemRoute: boolean;
}

export function HomeDirectionCard({
  directionId,
  title,
  description,
  pathwayCount,
  hasEcosystemRoute,
}: HomeDirectionCardProps) {
  const { t } = useTranslation();
  const href = buildPathwayLibraryHref(directionId);
  const ctaLabel =
    pathwayCount > 0
      ? t("home.directionPathwaysCount", { count: pathwayCount })
      : hasEcosystemRoute
        ? t("home.directionExploreResources")
        : t("home.directionComingSoon");

  return (
    <Link
      to={href}
      className="home-direction-card group flex h-full flex-col no-underline"
      data-direction-id={directionId}
      aria-label={`${title}, ${ctaLabel}`}
    >
      <h3 className="type-item-title text-[var(--color-text-primary)] group-hover:text-[var(--color-brand)]">
        {title}
      </h3>
      <p className="type-support mt-2 flex-1 text-[var(--color-text-secondary)]">
        {description}
      </p>
      <span className="home-direction-card__cta mt-5 inline-flex items-center gap-1.5 self-end type-body font-semibold text-[var(--color-brand)]">
        {ctaLabel}
        <ArrowRight
          size={16}
          aria-hidden="true"
          className="text-[var(--color-accent)] transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
