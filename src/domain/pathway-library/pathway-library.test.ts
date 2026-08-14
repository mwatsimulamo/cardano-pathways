import { describe, expect, it } from "vitest";
import { contentRepository } from "@/integrations/git-content/loader";
import {
  buildPathwayLibraryHref,
  buildPathwayLibrarySearchParams,
  deriveLibraryFilters,
  filterPathwayLibraryEntries,
  parsePathwayLibraryFilterFromSearchParams,
  searchPathwayLibraryEntries,
  sortPathwayLibraryEntries,
} from "./pathway-library";

describe("pathway-library", () => {
  const entries = contentRepository.getPathwayLibraryEntries("en");
  const labels = {
    directionLabels: Object.fromEntries(
      Object.entries(contentRepository.getDirectionLabels("en")).map(([id, value]) => [
        id,
        value.title,
      ]),
    ),
    kindLabels: {
      foundation: "Foundation",
      action: "Action",
      learning: "Action",
      specialization: "Specialization",
    },
  };

  it("loads all published pathways", () => {
    expect(entries.length).toBe(contentRepository.getPublishedPathwayIds().length);
  });

  it("orders foundation before action and specialization", () => {
    const sorted = sortPathwayLibraryEntries(entries);
    expect(sorted[0]?.pathway.kind).toBe("foundation");
    const kindIndexes = sorted.map((entry) => entry.pathway.kind);
    const foundationIndex = kindIndexes.indexOf("foundation");
    const actionIndex = kindIndexes.findIndex((kind) => kind === "action");
    const specializationIndex = kindIndexes.findIndex(
      (kind) => kind === "specialization",
    );
    expect(foundationIndex).toBeLessThan(actionIndex);
    expect(actionIndex).toBeLessThan(specializationIndex);
  });

  it("filters build pathways", () => {
    const buildEntries = filterPathwayLibraryEntries(entries, "build");
    expect(
      buildEntries.some((entry) => entry.pathway.id === "start-building-on-cardano"),
    ).toBe(true);
    expect(
      buildEntries.some((entry) => entry.pathway.id === "smart-contract-development"),
    ).toBe(true);
  });

  it("searches stake in English", () => {
    const results = searchPathwayLibraryEntries(entries, {
      query: "stake",
      filterId: "all",
      labels,
    });
    expect(results.some((entry) => entry.pathway.id === "stake-ada")).toBe(true);
  });

  it("searches smart contract in English", () => {
    const results = searchPathwayLibraryEntries(entries, {
      query: "smart contract",
      filterId: "all",
      labels,
    });
    expect(
      results.some((entry) => entry.pathway.id === "smart-contract-development"),
    ).toBe(true);
  });

  it("searches French content", () => {
    const frEntries = contentRepository.getPathwayLibraryEntries("fr");
    const frLabels = {
      directionLabels: Object.fromEntries(
        Object.entries(contentRepository.getDirectionLabels("fr")).map(
          ([id, value]) => [id, value.title],
        ),
      ),
      kindLabels: labels.kindLabels,
    };
    const results = searchPathwayLibraryEntries(frEntries, {
      query: "contenu",
      filterId: "all",
      labels: frLabels,
    });
    expect(
      results.some((entry) => entry.pathway.id === "create-content-for-cardano"),
    ).toBe(true);
  });

  it("returns empty results without fabricating pathways", () => {
    const results = searchPathwayLibraryEntries(entries, {
      query: "nonexistent-pathway-xyz",
      filterId: "all",
      labels,
    });
    expect(results).toEqual([]);
  });

  it("derives only filters with published pathways when catalog ids are omitted", () => {
    const filters = deriveLibraryFilters(entries, {
      all: "All",
      foundation: "Foundation",
      directions: labels.directionLabels,
    });
    const filterIds = filters.map((filter) => filter.id);
    expect(filterIds).toContain("use");
    expect(filterIds).toContain("build");
    expect(filterIds).not.toContain("learn");
    expect(filterIds).not.toContain("connect");
  });

  it("derives filters for all catalog directions when ids are provided", () => {
    const catalogIds = contentRepository
      .getDirections()
      .map((direction) => direction.id);
    const filters = deriveLibraryFilters(
      entries,
      {
        all: "All",
        foundation: "Foundation",
        directions: labels.directionLabels,
      },
      catalogIds,
    );
    const filterIds = filters.map((filter) => filter.id);
    expect(filterIds).toContain("learn");
    expect(filterIds).toContain("connect");
    expect(filterIds).toContain("run");
  });

  it("builds shareable library URLs for directions", () => {
    expect(buildPathwayLibraryHref("build")).toBe("/pathways?direction=build");
    expect(buildPathwayLibraryHref("all")).toBe("/pathways");
    expect(buildPathwayLibraryHref("foundation")).toBe("/pathways?filter=foundation");
  });

  it("parses direction filters from search params", () => {
    const validDirectionIds = new Set(
      contentRepository.getDirections().map((direction) => direction.id),
    );
    expect(
      parsePathwayLibraryFilterFromSearchParams(
        new URLSearchParams("direction=build"),
        validDirectionIds,
      ),
    ).toBe("build");
    expect(
      parsePathwayLibraryFilterFromSearchParams(
        new URLSearchParams("direction=unknown"),
        validDirectionIds,
      ),
    ).toBe("all");
    expect(
      parsePathwayLibraryFilterFromSearchParams(
        buildPathwayLibrarySearchParams("foundation"),
        validDirectionIds,
      ),
    ).toBe("foundation");
  });

  it("includes expectedOutcome on specialization entries when available", () => {
    const stake = entries.find((entry) => entry.pathway.id === "stake-ada");
    expect(stake?.pathway.expectedOutcome).toBeTruthy();
  });
});
