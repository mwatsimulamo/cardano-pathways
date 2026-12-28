import { useCallback, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/app/use-page-meta";
import {
  buildExplorationHref,
  hasExploration,
} from "@/integrations/git-content/explorations";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  buildPathwayHref,
  buildPathwayLibrarySearchParams,
  deriveLibraryFilters,
  parsePathwayLibraryFilterFromSearchParams,
  searchPathwayLibraryEntries,
  type PathwayLibraryEntry,
  type PathwayLibraryFilterId,
} from "@/domain/pathway-library";
import { pathwayMatcher } from "@/domain/navigation/pathway-matcher";
import { DirectionOutcomePanel } from "@/features/ecosystem/ChooseDirectionExperience";
import { PathwayDiscoveryCard } from "@/shared/ui/PathwayDiscoveryCard";
import type { SupportedLocale } from "../../../content/schemas/content";

const KIND_ORDER = ["foundation", "action", "specialization"] as const;

export function PathwaysLibraryPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as SupportedLocale;
  usePageMeta(t("pathwayLibrary.title"), t("pathwayLibrary.description"));
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState("");

  const allEntries = useMemo(
    () => contentRepository.getPathwayLibraryEntries(locale),
    [locale],
  );

  const catalogDirectionIds = useMemo(
    () => contentRepository.getDirections().map((direction) => direction.id),
    [],
  );

  const validDirectionIds = useMemo(
    () => new Set(catalogDirectionIds),
    [catalogDirectionIds],
  );

  const activeFilter = useMemo(
    () => parsePathwayLibraryFilterFromSearchParams(searchParams, validDirectionIds),
    [searchParams, validDirectionIds],
  );

  const setActiveFilter = useCallback(
    (filterId: PathwayLibraryFilterId) => {
      setSearchParams(buildPathwayLibrarySearchParams(filterId), { replace: true });
    },
    [setSearchParams],
  );

  const directionLabels = contentRepository.getDirectionLabels(locale);
  const directionNameMap = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(directionLabels).map(([id, value]) => [id, value.title]),
      ),
    [directionLabels],
  );

  const kindLabels = useMemo(
    () => ({
      foundation: t("pathwayLibrary.kind.foundation"),
      action: t("pathwayLibrary.kind.action"),
      learning: t("pathwayLibrary.kind.action"),
      specialization: t("pathwayLibrary.kind.specialization"),
    }),
    [t],
  );

  const filters = useMemo(
    () =>
      deriveLibraryFilters(
        allEntries,
        {
          all: t("pathwayLibrary.filter.all"),
          foundation: t("pathwayLibrary.filter.foundation"),
          directions: directionNameMap,
        },
        catalogDirectionIds,
      ),
    [allEntries, catalogDirectionIds, directionNameMap, t],
  );

  const visibleEntries = useMemo(
    () =>
      searchPathwayLibraryEntries(allEntries, {
        query,
        filterId: activeFilter,
        labels: {
          directionLabels: directionNameMap,
          kindLabels,
        },
      }),
    [activeFilter, allEntries, directionNameMap, kindLabels, query],
  );

  const groupedEntries = useMemo(() => {
    if (query.trim() || activeFilter !== "all") return null;

    const groups = new Map<string, PathwayLibraryEntry[]>();
    for (const kind of KIND_ORDER) {
      groups.set(kind, []);
    }

    for (const entry of visibleEntries) {
      const kind = entry.pathway.kind === "learning" ? "action" : entry.pathway.kind;
      const bucket = groups.get(kind) ?? groups.get("action")!;
      bucket.push(entry);
    }

    return KIND_ORDER.map((kind) => ({
      kind,
      label: kindLabels[kind],
      entries: groups.get(kind) ?? [],
    })).filter((group) => group.entries.length > 0);
  }, [activeFilter, kindLabels, query, visibleEntries]);

  const hasSearchQuery = query.trim().length > 0;
  const isDirectionFilter = activeFilter !== "all" && activeFilter !== "foundation";

  const directionRecommendation = useMemo(() => {
    if (!isDirectionFilter || hasSearchQuery || visibleEntries.length > 0) return null;

    return pathwayMatcher.recommend({
      locale,
      matchedIntent: null,
      userContext: {
        directionId: activeFilter,
        completedFoundation: true,
      },
    });
  }, [activeFilter, hasSearchQuery, isDirectionFilter, locale, visibleEntries.length]);

  const resolvePrerequisiteLabel = (pathwayIds: string[]): string | undefined => {
    const titles = pathwayIds
      .map((id) => contentRepository.getPathwayById(id, locale)?.title)
      .filter((title): title is string => Boolean(title));
    return titles.length > 0 ? titles.join(", ") : undefined;
  };

  const renderEntry = (entry: PathwayLibraryEntry, wide = false) => {
    const defaultEntryStepId = contentRepository.resolveDefaultEntryStepId(
      entry.pathway.id,
    );
    const interactive = hasExploration(entry.pathway.id);
    const href = interactive
      ? buildExplorationHref(entry.pathway.slug)
      : buildPathwayHref(entry.pathway, defaultEntryStepId);

    return (
      <PathwayDiscoveryCard
        key={entry.pathway.id}
        entry={entry}
        href={href}
        wide={wide}
        interactive={interactive}
        stops={
          wide
            ? contentRepository
                .getPathwaySteps(entry.pathway.id, locale)
                .map((step) => ({ id: step.id, title: step.title }))
            : undefined
        }
        directionLabel={
          entry.pathway.kind !== "foundation" && entry.primaryDirectionId
            ? directionNameMap[entry.primaryDirectionId]
            : undefined
        }
        prerequisiteLabel={resolvePrerequisiteLabel(entry.prerequisitePathwayIds)}
      />
    );
  };

  return (
    <div className="pathways-library-page layout-page px-4 sm:px-8">
      <header className="pathways-library-intro">
        <h1 className="type-display pathways-library-intro__title">
          {t("pathwayLibrary.title")}
        </h1>
        <p className="type-lead mt-4 text-[var(--color-text-secondary)]">
          {t("pathwayLibrary.description")}
        </p>
      </header>

      <div className="pathways-library-controls">
        <label htmlFor="pathway-library-search" className="sr-only">
          {t("pathwayLibrary.searchLabel")}
        </label>
        <div className="pathway-library-search">
          <Search
            size={20}
            aria-hidden="true"
            className="pathway-library-search__icon"
          />
          <input
            id="pathway-library-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("pathwayLibrary.searchPlaceholder")}
            className="pathway-library-search__input"
          />
        </div>

        <div
          role="toolbar"
          aria-label={t("pathwayLibrary.filtersLabel")}
          className="pathway-library-filters"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`pathway-library-filter ${isActive ? "pathway-library-filter--active" : ""}`}
              >
                {filter.id !== "all" ? (
                  <span
                    aria-hidden="true"
                    data-direction={filter.id}
                    className="filter-dot"
                  />
                ) : null}
                {filter.label}
              </button>
            );
          })}
        </div>

        <p
          role="status"
          aria-live="polite"
          className="pathway-library-result-count type-meta"
        >
          {t("pathwayLibrary.resultCount", { count: visibleEntries.length })}
        </p>

        {visibleEntries.length > 0 ? (
          <p className="pathways-library-guidance type-support">
            {t("pathwayLibrary.guidanceNote")}{" "}
            <Link to="/#discovery-heading" className="pathways-library-guidance__link">
              {t("pathwayLibrary.needGuidance")}
            </Link>
          </p>
        ) : null}
      </div>

      {visibleEntries.length > 0 ? (
        groupedEntries ? (
          <div className="pathways-library-groups">
            {groupedEntries.map((group) => (
              <section
                key={group.kind}
                aria-labelledby={`pathway-group-${group.kind}`}
                className="pathways-library-group"
              >
                <h2
                  id={`pathway-group-${group.kind}`}
                  className="pathways-library-group__title"
                >
                  {t(`pathwayLibrary.groupTitle.${group.kind}`)}
                </h2>
                <ul
                  className={`mt-6 list-none p-0 ${group.kind === "foundation" ? "" : "pathways-library-grid"}`}
                >
                  {group.entries.map((entry) => (
                    <li key={entry.pathway.id} className="min-h-full">
                      {renderEntry(entry, group.kind === "foundation")}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <ul className="pathways-library-grid p-0 list-none">
            {visibleEntries.map((entry) => (
              <li key={entry.pathway.id} className="min-h-full">
                {renderEntry(entry)}
              </li>
            ))}
          </ul>
        )
      ) : hasSearchQuery ? (
        <section
          aria-labelledby="pathway-library-empty-heading"
          className="pathways-library-empty"
        >
          <h2
            id="pathway-library-empty-heading"
            className="type-item-title text-[var(--color-text-primary)]"
          >
            {t("pathwayLibrary.emptyTitle")}
          </h2>
          <p className="type-support mt-3 text-[var(--color-text-secondary)]">
            {t("pathwayLibrary.emptyBody")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setQuery("")}
            >
              {t("pathwayLibrary.clearSearch")}
            </button>
            <Link to="/#discovery-heading" className="btn-primary inline-flex">
              {t("pathwayLibrary.openGuidedFinder")}
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveFilter("all")}
            >
              {t("pathwayLibrary.browseAll")}
            </button>
          </div>
        </section>
      ) : directionRecommendation ? (
        <section
          aria-labelledby="pathway-library-direction-heading"
          className="pathways-library-direction-empty"
        >
          <h2
            id="pathway-library-direction-heading"
            className="type-section-title text-center text-[var(--color-text-primary)]"
          >
            {directionNameMap[activeFilter] ?? activeFilter}
          </h2>
          <DirectionOutcomePanel
            recommendation={directionRecommendation}
            locale={locale}
          />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveFilter("all")}
            >
              {t("pathwayLibrary.browseAll")}
            </button>
            <Link to="/#discovery-heading" className="btn-primary inline-flex">
              {t("pathwayLibrary.openGuidedFinder")}
            </Link>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="pathway-library-empty-heading"
          className="pathways-library-empty pathways-library-empty--centered"
        >
          <h2
            id="pathway-library-empty-heading"
            className="type-item-title text-[var(--color-text-primary)]"
          >
            {t("pathwayLibrary.emptyTitle")}
          </h2>
          <p className="type-support mt-3 text-[var(--color-text-secondary)]">
            {t("pathwayLibrary.emptyBody")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveFilter("all")}
            >
              {t("pathwayLibrary.browseAll")}
            </button>
            <Link to="/#discovery-heading" className="btn-primary inline-flex">
              {t("pathwayLibrary.openGuidedFinder")}
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
