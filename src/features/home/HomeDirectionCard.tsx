import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { buildPathwayLibraryHref } from "@/domain/pathway-library";
import { DirectionIcon } from "@/shared/ui/DirectionIcon";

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
      className="line-card direction-card"
      data-direction={directionId}
      aria-label={`${title}, ${ctaLabel}`}
    >
      <DirectionIcon directionId={directionId} />
      <h3 className="direction-card__title mt-5">{title}</h3>
      <p className="type-support mt-2 flex-1 text-[var(--color-text-secondary)]">
        {description}
      </p>
      <span className="type-support mt-5 flex items-center justify-between gap-2 font-semibold text-[var(--line-ink)]">
        {ctaLabel}
        <ArrowRight size={18} aria-hidden="true" className="line-card__go" />
      </span>
    </Link>
  );
}
