import type { z } from "zod";
import type { catalogPathwaySpecializationsSchema } from "../../../content/schemas/content";

export type PathwaySpecializationChoice = z.infer<
  typeof catalogPathwaySpecializationsSchema
>["choices"][number];
