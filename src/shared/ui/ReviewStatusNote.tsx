import { useTranslation } from "react-i18next";
import type { ReviewStatus } from "../../../content/schemas/content";

interface ReviewStatusNoteProps {
  reviewStatus: ReviewStatus;
  lastReviewedAt?: string;
}

export function ReviewStatusNote({
  reviewStatus,
  lastReviewedAt,
}: ReviewStatusNoteProps) {
  const { t } = useTranslation();

  if (reviewStatus === "archived") {
    return null;
  }

  if (reviewStatus === "verified-by-maintainers" && lastReviewedAt) {
    return (
      <p className="text-xs text-[var(--color-text-secondary)]">
        {t("resource.verified", { date: lastReviewedAt })}
      </p>
    );
  }

  if (reviewStatus === "pending-review") {
    return (
      <p className="text-xs text-[var(--color-text-secondary)]">
        {t("resource.pendingReview")}
      </p>
    );
  }

  return null;
}
