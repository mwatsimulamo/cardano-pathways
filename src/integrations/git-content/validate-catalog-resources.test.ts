import { describe, expect, it } from "vitest";
import { validateCatalogResources } from "./validate-catalog-resources";
import type { CatalogResource } from "../../../content/schemas/content";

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

describe("validateCatalogResources", () => {
  it("accepts valid resources with unique ids", () => {
    expect(() => validateCatalogResources([base, { ...base, id: "other" }])).not.toThrow();
  });

  it("rejects duplicate resource ids", () => {
    expect(() => validateCatalogResources([base, base])).toThrow(/Duplicate resource id/);
  });

  it("rejects invalid urls", () => {
    expect(() => validateCatalogResources([{ ...base, url: "not-a-url" }])).toThrow();
  });

  it("accepts repository type", () => {
    expect(() =>
      validateCatalogResources([{ ...base, type: "repository", url: "https://github.com/org/repo" }]),
    ).not.toThrow();
  });
});
