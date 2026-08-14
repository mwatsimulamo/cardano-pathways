import type { CatalogPathway, ResolvedPathway } from "../../../content/schemas/content";
import type {
  PathwayLibraryEntry,
  PathwayLibraryFilterId,
  PathwayLibraryLabels,
  PathwayLibrarySearchOptions,
} from "./types";

const KIND_ORDER: Record<CatalogPathway["kind"], number> = {
  foundation: 0,
  action: 1,
  learning: 1,
  specialization: 2,
};

function normalizeSearchText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function buildPathwayCatalogOrder(
  pathways: CatalogPathway[],
  directionPathwayOrder: string[],
): Map<string, number> {
  const order = new Map<string, number>();
  let index = 0;

  for (const pathway of pathways) {
    if (pathway.status === "published" && pathway.kind === "foundation") {
      order.set(pathway.id, index++);
    }
  }

  for (const pathwayId of directionPathwayOrder) {
    if (!order.has(pathwayId)) {
      order.set(pathwayId, index++);
    }
  }

  for (const pathway of pathways) {
    if (pathway.status === "published" && !order.has(pathway.id)) {
      order.set(pathway.id, index++);
    }
  }

  return order;
}

export function flattenDirectionPathwayOrder(
  mappings: Array<{ pathwayIds: string[] }>,
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const mapping of mappings) {
    for (const pathwayId of mapping.pathwayIds) {
      if (seen.has(pathwayId)) continue;
      seen.add(pathwayId);
      ordered.push(pathwayId);
    }
  }
  return ordered;
}

export function resolvePathwayDirectionIds(
  pathwayId: string,
  mappings: Array<{ directionId: string; pathwayIds: string[] }>,
): string[] {
  const directions = new Set<string>();
  for (const mapping of mappings) {
    if (mapping.pathwayIds.includes(pathwayId)) {
      directions.add(mapping.directionId);
    }
  }
  return Array.from(directions);
}

export function resolvePrimaryDirectionId(
  pathwayId: string,
  mappings: Array<{ directionId: string; roleId?: string; pathwayIds: string[] }>,
): string | null {
  const general = mappings.find(
    (mapping) => !mapping.roleId && mapping.pathwayIds.includes(pathwayId),
  );
  if (general) return general.directionId;

  const roleSpecific = mappings.find((mapping) =>
    mapping.pathwayIds.includes(pathwayId),
  );
  return roleSpecific?.directionId ?? null;
}

export function sortPathwayLibraryEntries(
  entries: PathwayLibraryEntry[],
): PathwayLibraryEntry[] {
  return [...entries].sort((left, right) => {
    const kindDiff = KIND_ORDER[left.pathway.kind] - KIND_ORDER[right.pathway.kind];
    if (kindDiff !== 0) return kindDiff;
    return left.catalogOrder - right.catalogOrder;
  });
}

export function filterPathwayLibraryEntries(
  entries: PathwayLibraryEntry[],
  filterId: PathwayLibraryFilterId,
): PathwayLibraryEntry[] {
  if (filterId === "all") return entries;
  if (filterId === "foundation") {
    return entries.filter((entry) => entry.pathway.kind === "foundation");
  }
  return entries.filter((entry) => entry.directionIds.includes(filterId));
}

export function searchPathwayLibraryEntries(
  entries: PathwayLibraryEntry[],
  options: PathwayLibrarySearchOptions,
): PathwayLibraryEntry[] {
  const normalizedQuery = normalizeSearchText(options.query);
  const filtered = filterPathwayLibraryEntries(entries, options.filterId);
  if (!normalizedQuery) return filtered;

  return filtered.filter((entry) =>
    matchesPathwaySearch(entry, normalizedQuery, options.labels),
  );
}

function matchesPathwaySearch(
  entry: PathwayLibraryEntry,
  normalizedQuery: string,
  labels: PathwayLibraryLabels,
): boolean {
  const { pathway } = entry;
  const haystack = [
    pathway.title,
    pathway.description,
    pathway.expectedOutcome ?? "",
    labels.kindLabels[pathway.kind],
    ...entry.directionIds.map(
      (directionId) => labels.directionLabels[directionId] ?? directionId,
    ),
  ]
    .map(normalizeSearchText)
    .join(" ");

  return haystack.includes(normalizedQuery);
}

export const PATHWAY_LIBRARY_DIRECTION_PARAM = "direction";
export const PATHWAY_LIBRARY_KIND_FILTER_PARAM = "filter";
export const PATHWAY_LIBRARY_FOUNDATION_FILTER_VALUE = "foundation";

export function parsePathwayLibraryFilterFromSearchParams(
  params: URLSearchParams,
  validDirectionIds: ReadonlySet<string>,
): PathwayLibraryFilterId {
  const direction = params.get(PATHWAY_LIBRARY_DIRECTION_PARAM);
  if (direction && validDirectionIds.has(direction)) {
    return direction;
  }

  if (
    params.get(PATHWAY_LIBRARY_KIND_FILTER_PARAM) ===
    PATHWAY_LIBRARY_FOUNDATION_FILTER_VALUE
  ) {
    return "foundation";
  }

  return "all";
}

export function buildPathwayLibrarySearchParams(
  filterId: PathwayLibraryFilterId,
): URLSearchParams {
  const params = new URLSearchParams();

  if (filterId === "foundation") {
    params.set(
      PATHWAY_LIBRARY_KIND_FILTER_PARAM,
      PATHWAY_LIBRARY_FOUNDATION_FILTER_VALUE,
    );
    return params;
  }

  if (filterId !== "all") {
    params.set(PATHWAY_LIBRARY_DIRECTION_PARAM, filterId);
  }

  return params;
}

export function buildPathwayLibraryHref(
  filterId: PathwayLibraryFilterId = "all",
): string {
  const params = buildPathwayLibrarySearchParams(filterId);
  const query = params.toString();
  return query ? `/pathways?${query}` : "/pathways";
}

export function deriveLibraryFilters(
  entries: PathwayLibraryEntry[],
  filterLabels: {
    all: string;
    foundation: string;
    directions: Record<string, string>;
  },
  catalogDirectionIds?: readonly string[],
): Array<{ id: PathwayLibraryFilterId; label: string }> {
  const filters: Array<{ id: PathwayLibraryFilterId; label: string }> = [
    { id: "all", label: filterLabels.all },
  ];

  if (entries.some((entry) => entry.pathway.kind === "foundation")) {
    filters.push({ id: "foundation", label: filterLabels.foundation });
  }

  const directionIds =
    catalogDirectionIds ??
    ["use", "build", "govern", "create", "contribute"].filter((directionId) =>
      entries.some((entry) => entry.directionIds.includes(directionId)),
    );

  for (const directionId of directionIds) {
    const label = filterLabels.directions[directionId];
    if (!label) continue;
    filters.push({
      id: directionId,
      label,
    });
  }

  return filters;
}

export function buildPathwayHref(
  pathway: ResolvedPathway,
  defaultEntryStepId?: string,
): string {
  return defaultEntryStepId
    ? `/pathways/${pathway.slug}/${defaultEntryStepId}`
    : `/pathways/${pathway.slug}`;
}
