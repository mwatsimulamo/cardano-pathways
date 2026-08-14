const githubRepo = "https://github.com/mwatsimulamo/cardano-pathways";
const githubBlobMain = `${githubRepo}/blob/main`;

export const siteLinks = {
  githubRepo,
  contributingGuide: `${githubBlobMain}/CONTRIBUTING.md`,
  githubContributors: `${githubRepo}/graphs/contributors`,
  githubContributions: `${githubRepo}/pulse`,
  githubOpenIssues: `${githubRepo}/issues`,
  githubNewIssue: `${githubRepo}/issues/new`,
  docsContributing: {
    pathways: `${githubBlobMain}/docs/contributing/pathways.md`,
    resources: `${githubBlobMain}/docs/contributing/resources.md`,
    translations: `${githubBlobMain}/docs/contributing/translations.md`,
    contentStyle: `${githubBlobMain}/docs/contributing/content-style.md`,
    reviewProcess: `${githubBlobMain}/docs/contributing/review-process.md`,
  },
  issues: {
    pathwayProposal: `${githubRepo}/issues/new?template=pathway-proposal.yml`,
    resourceSuggestion: `${githubRepo}/issues/new?template=resource-suggestion.yml`,
    translation: `${githubRepo}/issues/new?template=translation.yml`,
    outdatedContent: `${githubRepo}/issues/new?template=outdated-content.yml`,
  },
} as const;
