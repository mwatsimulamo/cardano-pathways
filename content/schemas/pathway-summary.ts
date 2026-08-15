import { z } from "zod";
import { SUPPORTED_INTERPRET_LOCALES } from "../../server/interpretation/types.js";

export const pathwaySummaryRequestSchema = z.object({
  pathwayId: z.string().trim().min(1),
  locale: z.enum(SUPPORTED_INTERPRET_LOCALES),
});

export type PathwaySummaryRequest = z.infer<typeof pathwaySummaryRequestSchema>;

export const pathwaySummaryResultSchema = z.object({
  overview: z.string().trim().min(1).max(600),
  youWillExplore: z.array(z.string().trim().min(1).max(160)).min(1).max(4),
  recommendedBefore: z.string().trim().max(300).optional(),
});

export type PathwaySummaryResult = z.infer<typeof pathwaySummaryResultSchema>;

export type PathwaySummaryErrorCode =
  | "method_not_allowed"
  | "invalid_request"
  | "pathway_not_found"
  | "provider_unavailable"
  | "provider_timeout"
  | "validation_failed"
  | "internal_error";

export interface PathwaySummaryErrorBody {
  error: PathwaySummaryErrorCode;
}

export type PathwaySummaryHandlerStatus = 200 | 400 | 404 | 405 | 503 | 504 | 500;
