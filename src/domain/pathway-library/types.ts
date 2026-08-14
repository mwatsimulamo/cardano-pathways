import type { CatalogPathway, ResolvedPathway } from "../../../content/schemas/content";

export type PathwayLibraryFilterId = "all" | "foundation" | string;

export interface PathwayLibraryEntry {
  pathway: ResolvedPathway;
  stepCount: number;
  directionIds: string[];
  primaryDirectionId: string | null;
  prerequisitePathwayIds: string[];
  catalogOrder: number;
}

export interface PathwayLibraryLabels {
  directionLabels: Record<string, string>;
  kindLabels: Record<CatalogPathway["kind"], string>;
}

export interface PathwayLibrarySearchOptions {
  query: string;
  filterId: PathwayLibraryFilterId;
  labels: PathwayLibraryLabels;
}
