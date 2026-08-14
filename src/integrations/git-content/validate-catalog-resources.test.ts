import { describe, expect, it } from "vitest";
import {
  validateCatalogResources,
  validatePathwayCatalog,
  validateResourceUrl,
  ContentValidationError,
} from "./validate-catalog-resources";
import type { CatalogPathway, CatalogResource } from "../../../content/schemas/content";

const base: CatalogResource = {
  id: "sample",
  url: "https://example.com/page",
  publisher: "Example",
  publisherType: "cardano-organization",
  reviewStatus: "verified-by-maintainers",
  lastReviewedAt: "2026-07-31",
  reviewedBy: "@test",
  type: "documentation",
};

const basePathway: CatalogPathway = {
  id: "sample-pathway",
  slug: "sample-pathway",
  kind: "action",
  status: "published",
  goalIds: [],
  stepOrder: ["step-one"],
  entryPoints: [
    {
      id: "default",
      stepId: "step-one",
      labelKey: "entry.default",
      condition: "default",
    },
  ],
  prerequisites: [],
  lastReviewedAt: "2026-08-13",
};

describe("validateCatalogResources", () => {
  it("accepts valid resources with unique ids", () => {
    expect(() =>
      validateCatalogResources([
        base,
        { ...base, id: "other", url: "https://example.com/other" },
      ]),
    ).not.toThrow();
  });

  it("rejects duplicate resource ids", () => {
    expect(() => validateCatalogResources([base, base])).toThrow(
      ContentValidationError,
    );
    expect(() => validateCatalogResources([base, base])).toThrow(
      /Duplicate resource id "sample"/,
    );
  });

  it("rejects duplicate resource URLs", () => {
    expect(() => validateCatalogResources([base, { ...base, id: "other" }])).toThrow(
      /Duplicate resource URL/,
    );
  });

  it("rejects malformed urls", () => {
    expect(() => validateCatalogResources([{ ...base, url: "not-a-url" }])).toThrow(
      /malformed URL/,
    );
  });

  it("rejects non-https protocols", () => {
    expect(() =>
      validateCatalogResources([{ ...base, url: "http://example.com/page" }]),
    ).toThrow(/disallowed URL protocol/);
    expect(() =>
      validateCatalogResources([{ ...base, url: "javascript:alert(1)" }]),
    ).toThrow(/disallowed URL protocol/);
  });

  it("rejects missing reviewedBy", () => {
    expect(() => validateCatalogResources([{ ...base, reviewedBy: "  " }])).toThrow(
      /missing reviewedBy/,
    );
  });

  it("accepts repository type", () => {
    expect(() =>
      validateCatalogResources([
        { ...base, type: "repository", url: "https://github.com/org/repo" },
      ]),
    ).not.toThrow();
  });
});

describe("validateResourceUrl", () => {
  it("accepts https URLs", () => {
    expect(() => validateResourceUrl("https://docs.cardano.org", "docs")).not.toThrow();
  });

  it("rejects javascript URLs", () => {
    expect(() => validateResourceUrl("javascript:void(0)", "bad")).toThrow(
      /disallowed URL protocol/,
    );
  });
});

describe("validatePathwayCatalog", () => {
  it("accepts unique pathway ids and slugs", () => {
    expect(() =>
      validatePathwayCatalog([
        basePathway,
        { ...basePathway, id: "other-pathway", slug: "other-pathway" },
      ]),
    ).not.toThrow();
  });

  it("rejects duplicate pathway ids", () => {
    expect(() => validatePathwayCatalog([basePathway, basePathway])).toThrow(
      /Duplicate pathway id/,
    );
  });

  it("rejects duplicate pathway slugs", () => {
    expect(() =>
      validatePathwayCatalog([basePathway, { ...basePathway, id: "other-pathway" }]),
    ).toThrow(/Duplicate pathway slug/);
  });
});
