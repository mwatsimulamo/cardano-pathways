import type { PathwayCheckpoint } from "../../../content/schemas/content";
import type { localePathwayCheckpointsSchema } from "../../../content/schemas/content";
import type { z } from "zod";

type LocalePathwayCheckpoints = z.infer<
  typeof localePathwayCheckpointsSchema
>["checkpoints"];

export function validatePathwayCheckpoints(
  checkpoints: PathwayCheckpoint[],
  publishedPathwayIds: Set<string>,
  localeCheckpoints?: Record<"en" | "fr", LocalePathwayCheckpoints | undefined>,
): void {
  const seenPathwayIds = new Set<string>();

  for (const checkpoint of checkpoints) {
    if (seenPathwayIds.has(checkpoint.pathwayId)) {
      throw new Error(`Duplicate pathway checkpoint for "${checkpoint.pathwayId}"`);
    }
    seenPathwayIds.add(checkpoint.pathwayId);

    if (!publishedPathwayIds.has(checkpoint.pathwayId)) {
      throw new Error(
        `Pathway checkpoint references unknown pathway "${checkpoint.pathwayId}"`,
      );
    }

    if (checkpoint.type !== "checklist" || !localeCheckpoints) {
      continue;
    }

    for (const locale of ["en", "fr"] as const) {
      const copy = localeCheckpoints[locale]?.[checkpoint.pathwayId];
      if (!copy) {
        throw new Error(
          `Missing ${locale} checkpoint copy for pathway "${checkpoint.pathwayId}"`,
        );
      }

      for (const itemId of checkpoint.itemIds) {
        const label = copy.items?.[itemId];
        if (!label?.trim()) {
          throw new Error(
            `Missing ${locale} checkpoint item "${itemId}" for pathway "${checkpoint.pathwayId}"`,
          );
        }
      }
    }
  }
}
