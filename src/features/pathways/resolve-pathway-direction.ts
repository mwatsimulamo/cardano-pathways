import { contentRepository } from "@/integrations/git-content/loader";

export function resolvePathwayDirectionId(pathwayId: string): string | null {
  for (const mapping of contentRepository.getIntentPathwayMap()) {
    if (!mapping.pathwayIds.includes(pathwayId)) continue;
    const directionId = contentRepository.resolveDirectionIdForIntent(mapping.intentId);
    if (directionId) return directionId;
  }
  return null;
}
