import { parse as parseYaml } from "yaml";
import { resolveContentLocale, sourceLocale } from "@/app/locale-registry";
import {
  catalogExplorationSchema,
  localeExplorationSchema,
  resolveExploration,
  type Exploration,
} from "../../../content/schemas/exploration";

const catalogFiles = import.meta.glob("../../../content/catalog/explorations/*.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const localeFiles = import.meta.glob("../../../content/locales/*/explorations/*.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const catalog = new Map(
  Object.values(catalogFiles).map((raw) => {
    const exploration = catalogExplorationSchema.parse(parseYaml(raw));
    return [exploration.pathwayId, exploration];
  }),
);

export function hasExploration(pathwayId: string): boolean {
  return catalog.has(pathwayId);
}

export function getExploration(pathwayId: string, locale: string): Exploration | null {
  const entry = catalog.get(pathwayId);
  if (!entry) return null;

  const fileFor = (code: string) =>
    localeFiles[`../../../content/locales/${code}/explorations/${pathwayId}.yaml`];
  const raw = fileFor(resolveContentLocale(locale)) ?? fileFor(sourceLocale);
  return raw
    ? resolveExploration(entry, localeExplorationSchema.parse(parseYaml(raw)))
    : null;
}

export function buildExplorationHref(slug: string): string {
  return `/pathways/${slug}/explore`;
}
