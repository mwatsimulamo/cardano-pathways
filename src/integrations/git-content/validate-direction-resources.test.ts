import { describe, expect, it } from "vitest";

import {
  validateDirectionResourceReferences,
  resolveDirectionResourceIdsFromRoutes,
} from "./validate-direction-resources";

import type {
  CatalogResource,
  DirectionResourceRoute,
} from "../../../content/schemas/content";

const resources: CatalogResource[] = [
  {
    id: "res-a",

    url: "https://example.com/a",

    publisher: "Test",

    publisherType: "cardano-organization",

    reviewStatus: "verified-by-maintainers",

    lastReviewedAt: "2026-07-01",

    reviewedBy: "@test",

    type: "documentation",
  },

  {
    id: "res-b",

    url: "https://example.com/b",

    publisher: "Test",

    publisherType: "cardano-organization",

    reviewStatus: "verified-by-maintainers",

    lastReviewedAt: "2026-07-01",

    reviewedBy: "@test",

    type: "documentation",
  },

  {
    id: "res-c",

    url: "https://example.com/c",

    publisher: "Test",

    publisherType: "cardano-organization",

    reviewStatus: "verified-by-maintainers",

    lastReviewedAt: "2026-07-01",

    reviewedBy: "@test",

    type: "documentation",
  },
];

const directions = new Set(["learn", "build", "contribute"]);

describe("validateDirectionResourceReferences", () => {
  it("accepts valid direction routes", () => {
    const routes: DirectionResourceRoute[] = [
      { directionId: "learn", resourceIds: ["res-a"] },
    ];

    expect(() =>
      validateDirectionResourceReferences(routes, resources, directions),
    ).not.toThrow();
  });

  it("rejects unknown direction ids", () => {
    const routes: DirectionResourceRoute[] = [
      { directionId: "missing", resourceIds: [] },
    ];

    expect(() =>
      validateDirectionResourceReferences(routes, resources, directions),
    ).toThrow(/Unknown directionId/);
  });

  it("rejects duplicate route signatures", () => {
    const routes: DirectionResourceRoute[] = [
      { directionId: "build", devExperience: "web2", resourceIds: ["res-a"] },

      { directionId: "build", devExperience: "web2", resourceIds: ["res-b"] },
    ];

    expect(() =>
      validateDirectionResourceReferences(routes, resources, directions),
    ).toThrow(/Duplicate direction route/);
  });

  it("rejects multiple general routes for one direction", () => {
    const routes: DirectionResourceRoute[] = [
      { directionId: "build", resourceIds: ["res-a"] },

      { directionId: "build", resourceIds: ["res-b"] },
    ];

    expect(() =>
      validateDirectionResourceReferences(routes, resources, directions),
    ).toThrow(/Duplicate direction route|Multiple general routes/);
  });
});

describe("resolveDirectionResourceIdsFromRoutes", () => {
  const routes: DirectionResourceRoute[] = [
    { directionId: "build", resourceIds: ["res-a", "res-b"] },

    { directionId: "build", devExperience: "web2", resourceIds: ["res-c", "res-a"] },

    {
      directionId: "contribute",

      roleId: "content-creator",

      resourceIds: ["res-b"],
    },
  ];

  it("prefers devExperience-specific build route", () => {
    expect(
      resolveDirectionResourceIdsFromRoutes(routes, "build", undefined, "web2"),
    ).toEqual(["res-c", "res-a"]);
  });

  it("falls back to general build route", () => {
    expect(resolveDirectionResourceIdsFromRoutes(routes, "build")).toEqual([
      "res-a",
      "res-b",
    ]);
  });

  it("resolves role-specific contribute route", () => {
    expect(
      resolveDirectionResourceIdsFromRoutes(routes, "contribute", "content-creator"),
    ).toEqual(["res-b"]);
  });

  it("does not fall back to general route when role has no dedicated route", () => {
    expect(
      resolveDirectionResourceIdsFromRoutes(routes, "contribute", "educator"),
    ).toEqual([]);
  });

  it("preserves resource order", () => {
    expect(
      resolveDirectionResourceIdsFromRoutes(routes, "build", undefined, "web2")[0],
    ).toBe("res-c");
  });
});
