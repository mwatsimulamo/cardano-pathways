import type { z } from "zod";
import type { catalogPathwayEntryRulesSchema } from "../../../content/schemas/content";

export type PathwayEntryRule = z.infer<
  typeof catalogPathwayEntryRulesSchema
>["rules"][number];
