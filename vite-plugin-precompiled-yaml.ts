import { readFile } from "node:fs/promises";
import type { Plugin } from "vite";
import { parse } from "yaml";

const YAML_RAW = /\.yaml\?raw$/;
const JSON_PARSER_ID = "\0precompiled-yaml-parser";

/**
 * Production builds only: converts catalog YAML to JSON text at build time, and
 * replaces the browser's YAML parser with JSON.parse. The loaders stay unchanged,
 * and visitors do not download a YAML parser.
 */
export function precompiledYamlPlugin(): Plugin {
  return {
    name: "precompiled-yaml",
    apply: "build",
    enforce: "pre",
    resolveId(source) {
      return source === "yaml" ? JSON_PARSER_ID : null;
    },
    async load(id) {
      if (id === JSON_PARSER_ID) {
        return "export const parse = (text) => JSON.parse(text);";
      }
      if (!YAML_RAW.test(id)) return null;

      const file = id.replace(/\?raw$/, "");
      this.addWatchFile(file);
      const json = JSON.stringify(parse(await readFile(file, "utf8")));
      return `export default ${JSON.stringify(json)};`;
    },
  };
}
