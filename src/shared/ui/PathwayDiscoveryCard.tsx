import { ArrowRight } from "lucide-react";
import { Fragment } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import type { PathwayLibraryEntry } from "@/domain/pathway-library";
import { DirectionIcon } from "@/shared/ui/DirectionIcon";
import { RouteStops, type RouteStop } from "@/shared/ui/RouteStops";

interface PathwayDiscoveryCardProps {
  entry: PathwayLibraryEntry;
  href: string;
  directionLabel?: string;
  prerequisiteLabel?: string;
  /** Named steps to draw on the card. Without them, the route shows one dot per step. */
  stops?: RouteStop[];
  /** Full-width card with its route beside the text on wide screens. */
  wide?: boolean;
  /** The pathway opens as a hands-on exploration. */
  interactive?: boolean;
}

const MAX_NAMED_STOPS = 3;

export function PathwayDiscoveryCard({
  entry,
  href,
  directionLabel,
  prerequisiteLabel,
  stops,
  wide = false,
  interactive = false,
}: PathwayDiscoveryCardProps) {
  const { t } = useTranslation();
  const { pathway, stepCount } = entry;
  const directionId =
    pathway.kind === "foundation" ? undefined : (entry.primaryDirectionId ?? undefined);
  const namedStops = wide ? stops : stops?.slice(0, MAX_NAMED_STOPS);
  const hiddenStops = (stops?.length ?? 0) - (namedStops?.length ?? 0);

  return (
    <Link
      to={href}
      data-direction={directionId ?? "foundation"}
      className={`line-card pathway-card ${wide ? "pathway-card--wide" : ""}`}
      aria-label={`${pathway.title}, ${t("pathwayLibrary.explorePathway")}`}
    >
      <div className={wide ? "" : "flex flex-1 flex-col"}>
        <div className="flex items-center gap-3">
          <DirectionIcon directionId={directionId} />
          <p className="type-support m-0 text-[var(--color-text-secondary)]">
            {directionLabel ? (
              <span className="block font-semibold text-[var(--line-ink)]">
                {directionLabel}
              </span>
            ) : null}
            {t("home.stepsLabel", { count: stepCount })}
            {interactive ? ` · ${t("exploration.badge")}` : null}
          </p>
        </div>
        <h3 className="pathway-card__title mt-5">{pathway.title}</h3>
        <p className="type-support mt-2.5 text-[var(--color-text-secondary)]">
          {pathway.expectedOutcome ?? pathway.description}
        </p>
        {prerequisiteLabel ? (
          <p className="type-meta mt-3 text-[var(--color-text-muted)]">
            {t("pathwayLibrary.recommendedAfter")} {prerequisiteLabel}
          </p>
        ) : null}
      </div>

      {namedStops ? (
        <div className={wide ? "mt-7 lg:mt-0" : "mt-6"}>
          <RouteStops
            stops={namedStops}
            orientation={wide ? "horizontal" : "vertical"}
            moreLabel={
              hiddenStops > 0 ? t("home.moreSteps", { count: hiddenStops }) : undefined
            }
          />
        </div>
      ) : (
        <div className="route-dots mt-6" aria-hidden="true">
          {Array.from({ length: stepCount }, (_, index) => (
            <Fragment key={index}>
              {index > 0 ? <span className="route-dots__link" /> : null}
              <span className="route-dots__stop" />
            </Fragment>
          ))}
          <ArrowRight size={18} strokeWidth={2.5} className="line-card__go ml-2" />
        </div>
      )}
    </Link>
  );
}
