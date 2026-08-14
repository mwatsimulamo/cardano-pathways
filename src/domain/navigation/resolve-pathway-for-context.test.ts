import { describe, expect, it } from "vitest";
import {
  pickFirstMatchingPathway,
  pathwayEntryRuleMatches,
} from "./resolve-pathway-for-context";

describe("resolve-pathway-for-context", () => {
  it("matches stake-ada when intent is staking and familiarity is user", () => {
    const rule = {
      pathwayId: "stake-ada",
      anyOf: [{ intentId: "staking", familiarityIn: ["user", "contributor"] as const }],
    };
    expect(
      pathwayEntryRuleMatches(rule, {
        intentId: "staking",
        userContext: { familiarity: "user" },
      }),
    ).toBe(true);
  });

  it("picks first matching pathway in candidate order", () => {
    const rules = new Map([
      [
        "stake-ada",
        {
          pathwayId: "stake-ada",
          anyOf: [{ intentId: "staking", familiarityIn: ["user"] }],
        },
      ],
      ["get-started-with-ada", { pathwayId: "get-started-with-ada", always: true }],
    ]);
    expect(
      pickFirstMatchingPathway(["stake-ada", "get-started-with-ada"], rules, {
        intentId: "staking",
        userContext: { familiarity: "user" },
      }),
    ).toBe("stake-ada");
  });

  it("requires content-creator role for create pathway via contribute context", () => {
    const rule = {
      pathwayId: "create-content-for-cardano",
      anyOf: [{ directionId: "create" }, { roleId: "content-creator" }],
    };
    expect(
      pathwayEntryRuleMatches(rule, {
        directionId: "contribute",
        userContext: { roleId: "content-creator" },
      }),
    ).toBe(true);
    expect(
      pathwayEntryRuleMatches(rule, {
        directionId: "contribute",
        userContext: { roleId: "developer" },
      }),
    ).toBe(false);
  });
});
