import { ArrowLeft, BookOpen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router";
import { usePageMeta } from "@/app/use-page-meta";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";
import { resolvePathwayDirectionId } from "@/features/pathways/resolve-pathway-direction";
import { getExploration } from "@/integrations/git-content/explorations";
import { contentRepository } from "@/integrations/git-content/loader";
import type { Exploration } from "../../../content/schemas/exploration";
import { ExplorationFinish } from "./ExplorationFinish";
import { ExplorationStopCard } from "./ExplorationStopCard";
import { loadDoneStops, saveDoneStops } from "./exploration-progress";

export function ExplorationPage() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const pathway = slug ? contentRepository.getPathway(slug, i18n.language) : null;
  const exploration = pathway ? getExploration(pathway.id, i18n.language) : null;
  usePageMeta(pathway?.title, pathway?.description);

  if (!pathway) return <NotFoundPage kind="pathway" />;
  if (!exploration) return <Navigate to={`/pathways/${pathway.slug}`} replace />;

  return (
    <ExplorationRoute
      key={pathway.id}
      exploration={exploration}
      title={pathway.title}
      readHref={`/pathways/${pathway.slug}`}
    />
  );
}

interface ExplorationRouteProps {
  exploration: Exploration;
  title: string;
  readHref: string;
}

function ExplorationRoute({ exploration, title, readHref }: ExplorationRouteProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const { stops, pathwayId } = exploration;
  const navigate = useNavigate();
  const [firstBet] = useState(
    () => (location.state as { optionId?: string } | null)?.optionId,
  );

  const [doneIds, setDoneIds] = useState(() => loadDoneStops(pathwayId));
  const [index, setIndex] = useState(() => {
    if (firstBet) return 0;
    const next = stops.findIndex((stop) => !doneIds.includes(stop.id));
    return next === -1 ? stops.length : next;
  });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);

  // After moving to another stop, start reading at its question.
  // The browser keeps this answer on reload, which would send readers back to the first stop.
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!hasMoved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [index]);

  const goTo = (next: number) => {
    hasMoved.current = true;
    setIndex(next);
  };

  const updateDone = (next: string[]) => {
    setDoneIds(next);
    saveDoneStops(pathwayId, next);
  };

  const stop = stops[index];

  return (
    <div
      className="exploration layout-page px-4 py-8 sm:px-8 sm:py-12"
      data-direction={resolvePathwayDirectionId(pathwayId) ?? "foundation"}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Link to="/pathways" className="exploration-link">
          <ArrowLeft size={16} aria-hidden="true" />
          {t("pathway.backToPathways")}
        </Link>
        <Link to={readHref} className="exploration-link">
          <BookOpen size={16} aria-hidden="true" />
          {t("exploration.readAll")}
        </Link>
      </div>

      <div className="exploration-layout">
        <section className="exploration-card" aria-labelledby="exploration-question">
          <p className="m-0 font-semibold text-[var(--line-ink)]">
            {title}
            {stop ? (
              <span className="font-normal text-[var(--color-text-secondary)]">
                {" · "}
                {t("exploration.stopOf", { current: index + 1, total: stops.length })}
              </span>
            ) : null}
          </p>
          <div className="route-dots mt-3" aria-hidden="true">
            {stops.map((item, position) => (
              <span
                key={item.id}
                className={position > 0 ? "route-dots__segment" : "contents"}
              >
                {position > 0 ? <span className="route-dots__link" /> : null}
                <span
                  className="route-dots__stop"
                  data-reached={position <= index ? "" : undefined}
                />
              </span>
            ))}
          </div>

          <h1
            id="exploration-question"
            ref={headingRef}
            tabIndex={-1}
            className="exploration-question"
          >
            {stop ? stop.question : t("exploration.finishedTitle")}
          </h1>

          {stop ? (
            <ExplorationStopCard
              key={stop.id}
              stop={stop}
              initialOptionId={index === 0 ? firstBet : undefined}
              isLast={index === stops.length - 1}
              onDone={() => {
                if (!doneIds.includes(stop.id)) updateDone([...doneIds, stop.id]);
              }}
              onNext={() => goTo(index + 1)}
            />
          ) : (
            <ExplorationFinish
              exploration={exploration}
              title={title}
              onRestart={() => {
                updateDone([]);
                goTo(0);
              }}
            />
          )}

          {stop && index > 0 ? (
            <button
              type="button"
              className="text-button mt-6 block"
              onClick={() => goTo(index - 1)}
            >
              {t("exploration.previous")}
            </button>
          ) : null}
        </section>

        {stop ? (
          <aside className="exploration-notebook" aria-labelledby="notebook-title">
            <h2 id="notebook-title" className="type-item-title">
              {t("exploration.notebook")}
            </h2>
            {doneIds.length === 0 ? (
              <p className="type-support mt-2 mb-0 text-[var(--color-text-secondary)]">
                {t("exploration.notebookEmpty")}
              </p>
            ) : (
              <ul className="mt-3 mb-0 grid list-none gap-3 p-0">
                {stops
                  .filter((item) => doneIds.includes(item.id))
                  .map((item) => (
                    <li key={item.id} className="exploration-notebook__note">
                      {item.note}
                    </li>
                  ))}
              </ul>
            )}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
