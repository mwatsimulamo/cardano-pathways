import { describe, expect, it } from "vitest";
import { parseStepBody, splitBold } from "./step-body";

describe("parseStepBody", () => {
  it("separates paragraphs, lists and warnings", () => {
    expect(
      parseStepBody("Intro\n\n- one\n- two\n\n1. first\n2. second\n\n> careful"),
    ).toEqual([
      { kind: "paragraph", text: "Intro" },
      { kind: "bullets", items: ["one", "two"] },
      { kind: "numbers", items: ["first", "second"] },
      { kind: "warning", text: "careful" },
    ]);
  });

  it("keeps a dash inside a sentence as text", () => {
    expect(parseStepBody("5 - 3 is 2")).toEqual([
      { kind: "paragraph", text: "5 - 3 is 2" },
    ]);
  });
});

describe("splitBold", () => {
  it("marks the bold parts", () => {
    expect(splitBold("**Fees.** Look at both")).toEqual([
      { text: "Fees.", bold: true },
      { text: " Look at both", bold: false },
    ]);
  });
});
