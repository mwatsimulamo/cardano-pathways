/**
 * Centralized review lifecycle constants for content governance.
 * Used by content:status (informational) — not CI-blocking by default.
 */
export const REVIEW_STALE_AFTER_MONTHS = 12;

export function monthsSinceReview(dateString: string, reference = new Date()): number {
  const reviewed = new Date(dateString);
  return (reference.getTime() - reviewed.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
}

export function isResourcePotentiallyStale(
  lastReviewedAt: string,
  reviewStatus: string,
  reference = new Date(),
): boolean {
  if (reviewStatus === "archived") return false;
  return monthsSinceReview(lastReviewedAt, reference) > REVIEW_STALE_AFTER_MONTHS;
}

export const ALLOWED_RESOURCE_URL_PROTOCOLS = ["https:"] as const;

export const REVIEW_STATUS_LABELS = {
  "verified-by-maintainers": "Reviewed by maintainers",
  "pending-review": "Pending review",
  archived: "Deprecated / archived",
} as const;
