/**
 * @vitest-environment node
 */
import { describe, expect, it } from "vitest";
import { loadCatalogFromDisk } from "../../scripts/lib/load-catalog";
import { validateContentCatalog } from "../../src/integrations/git-content/validate-content-catalog";

describe("repository content catalog", () => {
  it("loads and validates the Git catalog on disk", () => {
    const catalog = loadCatalogFromDisk();
    expect(() => validateContentCatalog(catalog)).not.toThrow();
  });
});
