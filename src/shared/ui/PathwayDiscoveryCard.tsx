import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import type { PathwayLibraryEntry } from "@/domain/pathway-library";
import { DirectionIcon } from "@/shared/ui/DirectionIcon";

interface PathwayDiscoveryCardProps {
  entry: PathwayLibraryEntry;
  href: string;
  prerequisiteLabel?: string;
}

export function PathwayDiscoveryCard({
  entry,
  href,
  prerequisiteLabel,
}: PathwayDiscoveryCardProps) {
  const { t } = useTranslation();
  const { pathway, stepCount } = entry;
  const isFoundation = pathway.kind === "foundation";

  return (
    <article
      className={`pathway-library-card h-full ${isFoundation ? "pathway-library-card--foundation" : ""}`}
    >
      <Link
        to={href}
        className="pathway-library-card__link group flex h-full flex-col no-underline"
        aria-label={`${pathway.title}, ${t("pathwayLibrary.explorePathway")}`}
      >
        <DirectionIcon
          directionId={isFoundation ? undefined : entry.primaryDirectionId}
        />
        <h2 className="pathway-library-card__title type-item-title mt-4">
          {pathway.title}
        </h2>

        <p className="pathway-library-card__description type-support mt-3 flex-1">
          {pathway.expectedOutcome ?? pathway.description}
        </p>

        {prerequisiteLabel ? (
          <p className="pathway-library-card__meta type-meta mt-4">
            {t("pathwayLibrary.recommendedAfter")}: {prerequisiteLabel}
          </p>
        ) : null}

        <div className="pathway-library-card__footer mt-8 flex items-center justify-between gap-4 pt-5">
          <span className="pathway-library-card__meta type-meta">
            {t("home.stepsLabel", { count: stepCount })}
          </span>
          <span className="pathway-library-card__cta inline-flex items-center gap-1.5 type-body font-semibold">
            {t("pathwayLibrary.explorePathway")}
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="pathway-library-card__cta-icon transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}
