/**
 * Future community spotlight entries — populated only from verified GitHub contributions.
 * Leave empty until real data is available; never invent placeholder contributors.
 */
export interface ContributeSpotlightEntry {
  id: string;
  contributorName: string;
  contributionTypeKey: string;
  summaryKey: string;
  relatedLabelKey: string;
  githubUrl: string;
}

export const contributeSpotlightEntries: ContributeSpotlightEntry[] = [];
