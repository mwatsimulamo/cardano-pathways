import { describe, expect, it } from "vitest";
import {
  REVIEW_STALE_AFTER_MONTHS,
  isResourcePotentiallyStale,
  monthsSinceReview,
} from "./content-governance-config";

describe("content governance review lifecycle", () => {
  it("marks resources older than the review window as potentially stale", () => {
    const reference = new Date("2026-08-13");
    const staleDate = "2024-01-01";
    expect(monthsSinceReview(staleDate, reference)).toBeGreaterThan(
      REVIEW_STALE_AFTER_MONTHS,
    );
    expect(
      isResourcePotentiallyStale(staleDate, "verified-by-maintainers", reference),
    ).toBe(true);
  });

  it("does not mark archived resources as stale", () => {
    expect(isResourcePotentiallyStale("2020-01-01", "archived")).toBe(false);
  });

  it("does not mark recently reviewed resources as stale", () => {
    expect(
      isResourcePotentiallyStale(
        "2026-07-01",
        "verified-by-maintainers",
        new Date("2026-08-13"),
      ),
    ).toBe(false);
  });
});
