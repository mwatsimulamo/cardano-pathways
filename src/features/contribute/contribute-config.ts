import { siteLinks } from "@/app/site-links";

export const CONTRIBUTION_AREA_IDS = [
  "pathways",
  "resources",
  "translations",
  "content",
  "issues",
] as const;

export type ContributionAreaId = (typeof CONTRIBUTION_AREA_IDS)[number];

export const contributionAreaLinks: Record<
  ContributionAreaId,
  { guide: string; action: string }
> = {
  pathways: {
    guide: siteLinks.docsContributing.pathways,
    action: siteLinks.issues.pathwayProposal,
  },
  resources: {
    guide: siteLinks.docsContributing.resources,
    action: siteLinks.issues.resourceSuggestion,
  },
  translations: {
    guide: siteLinks.docsContributing.translations,
    action: siteLinks.issues.translation,
  },
  content: {
    guide: siteLinks.docsContributing.contentStyle,
    action: siteLinks.contributingGuide,
  },
  issues: {
    guide: siteLinks.docsContributing.reviewProcess,
    action: siteLinks.githubNewIssue,
  },
};

export const HOW_TO_CONTRIBUTE_STEP_IDS = [
  "choose",
  "guide",
  "submit",
  "review",
] as const;

export type HowToContributeStepId = (typeof HOW_TO_CONTRIBUTE_STEP_IDS)[number];

export const CONTRIBUTION_BENEFIT_IDS = [
  "impact",
  "experience",
  "history",
  "recognition",
] as const;

export type ContributionBenefitId = (typeof CONTRIBUTION_BENEFIT_IDS)[number];
