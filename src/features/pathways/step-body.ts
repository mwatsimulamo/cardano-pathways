export type StepBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "warning"; text: string }
  | { kind: "bullets" | "numbers"; items: string[] };

const BULLET = /^- /;
const NUMBER = /^\d+\. /;

/** Reads the small Markdown subset allowed in steps: paragraphs, lists and "> " warnings. */
export function parseStepBody(body: string): StepBlock[] {
  return body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block): StepBlock => {
      const lines = block.split("\n").map((line) => line.trim());
      if (lines.every((line) => BULLET.test(line))) {
        return { kind: "bullets", items: lines.map((l) => l.replace(BULLET, "")) };
      }
      if (lines.every((line) => NUMBER.test(line))) {
        return { kind: "numbers", items: lines.map((l) => l.replace(NUMBER, "")) };
      }
      if (lines.every((line) => line.startsWith(">"))) {
        return {
          kind: "warning",
          text: lines.map((line) => line.replace(/^>\s?/, "")).join(" "),
        };
      }
      return { kind: "paragraph", text: lines.join(" ") };
    });
}

/** Splits "a **b** c" into plain and bold parts. */
export function splitBold(text: string): { text: string; bold: boolean }[] {
  return text
    .split(/\*\*(.+?)\*\*/)
    .map((part, index) => ({ text: part, bold: index % 2 === 1 }))
    .filter((part) => part.text !== "");
}
