import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { loadCatalogFromDisk } from "../../scripts/lib/load-catalog.js";
import {
  localePathwaySchema,
  stepFrontmatterSchema,
} from "../../content/schemas/content.js";
import type { PathwaySummaryRequest } from "../../content/schemas/pathway-summary.js";

export interface PathwaySummarySource {
  pathwayId: string;
  locale: PathwaySummaryRequest["locale"];
  title: string;
  description: string;
  expectedOutcome?: string;
  kind: string;
  prerequisites: string[];
  prerequisiteTitles: string[];
  stepTitles: string[];
  stepSummaries: string[];
  resourceTitles: string[];
}

function readStepFrontmatter(path: string) {
  if (!existsSync(path)) return null;
  const raw = readFileSync(path, "utf-8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  return stepFrontmatterSchema.parse(parseYaml(match[1]));
}

export function loadPathwaySummarySource(
  pathwayId: string,
  locale: PathwaySummaryRequest["locale"],
): PathwaySummarySource | null {
  const catalog = loadCatalogFromDisk();
  const pathway = catalog.pathways.find((entry) => entry.id === pathwayId);
  if (!pathway || pathway.status !== "published") return null;

  const localePathwayPath = join(
    catalog.root,
    "content/locales",
    locale,
    "pathways",
    `${pathwayId}.yaml`,
  );
  if (!existsSync(localePathwayPath)) return null;
  const localePathway = localePathwaySchema.parse(
    parseYaml(readFileSync(localePathwayPath, "utf-8")),
  );

  const stepTitles: string[] = [];
  const stepSummaries: string[] = [];
  for (const stepId of pathway.stepOrder) {
    const stepPath = join(
      catalog.root,
      "content/locales",
      locale,
      "steps",
      pathwayId,
      `${stepId}.md`,
    );
    const frontmatter = readStepFrontmatter(stepPath);
    if (!frontmatter) continue;
    stepTitles.push(frontmatter.title);
    stepSummaries.push(
      frontmatter.whyItMatters ?? frontmatter.action ?? frontmatter.title,
    );
  }

  const prerequisiteTitles = pathway.prerequisites
    .map((id: string) => {
      const prereqPath = join(
        catalog.root,
        "content/locales",
        locale,
        "pathways",
        `${id}.yaml`,
      );
      if (!existsSync(prereqPath)) return null;
      const prereq = localePathwaySchema.parse(
        parseYaml(readFileSync(prereqPath, "utf-8")),
      );
      return prereq.title;
    })
    .filter((title: string | null): title is string => Boolean(title));

  const resourceIds = new Set<string>();
  for (const step of catalog.steps.filter((entry) => entry.pathwayId === pathwayId)) {
    for (const resourceId of step.resourceIds) resourceIds.add(resourceId);
  }
  const resourceTitles = [...resourceIds]
    .map((id) => catalog.resources.find((resource) => resource.id === id)?.id)
    .filter((id): id is string => Boolean(id))
    .slice(0, 8);

  return {
    pathwayId,
    locale,
    title: localePathway.title,
    description: localePathway.description,
    expectedOutcome: localePathway.expectedOutcome,
    kind: pathway.kind,
    prerequisites: pathway.prerequisites,
    prerequisiteTitles,
    stepTitles,
    stepSummaries,
    resourceTitles,
  };
}

export function buildPathwaySummaryPrompt(source: PathwaySummarySource): string {
  return [
    `Pathway title: ${source.title}`,
    `Description: ${source.description}`,
    source.expectedOutcome ? `Expected outcome: ${source.expectedOutcome}` : null,
    `Kind: ${source.kind}`,
    source.prerequisiteTitles.length
      ? `Prerequisites (canonical): ${source.prerequisiteTitles.join("; ")}`
      : "Prerequisites: none",
    `Steps: ${source.stepTitles.join(" | ")}`,
    `Step focus: ${source.stepSummaries.join(" | ")}`,
    source.resourceTitles.length
      ? `Linked resource IDs (canonical): ${source.resourceTitles.join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");
}
