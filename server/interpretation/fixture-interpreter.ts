import type { InterpretationResult } from "../../content/schemas/interpretation.js";
import {
  createFallbackInterpretation,
  createNonCardanoInterpretation,
} from "../../content/schemas/interpretation.js";
import { detectClarificationNeeded } from "./detect-clarification-server.js";
import type { InterpretApiLocale } from "./types.js";
import type { InterpretationProvider } from "./providers/interpretation-provider.js";

interface FixturePattern {
  test: (text: string) => boolean;
  result: Omit<InterpretationResult, "confidence"> & {
    confidence?: InterpretationResult["confidence"];
  };
}

function normalize(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

const NON_CARDANO_PATTERNS = [
  /\bbook\b.*\b(hotel|flight)\b/,
  /\bflight\b/,
  /\bhotel\b/,
  /\brestaurant\b/,
  /\bweather\b/,
];

const AMBIGUOUS_PATTERNS = [
  /\b(don't know|do not know|not sure|something with cardano)\b/,
  /\b(je ne sais pas|pas sur|quelque chose avec cardano)\b/,
];

const FIXTURE_PATTERNS: FixturePattern[] = [
  {
    test: (text) =>
      includesAny(text, [
        "react",
        "typescript",
        "web2",
        "web developer",
        "developpeur react",
        "developpeur web",
      ]) &&
      includesAny(text, [
        "build",
        "develop",
        "dapp",
        "building",
        "developing",
        "developper",
        "developpe",
        "construire",
      ]) &&
      text.includes("cardano"),
    result: {
      intentId: "build",
      directionId: "build",
      devExperience: "web2",
      confidence: "high",
    },
  },
  {
    test: (text) =>
      text.includes("cardano") &&
      includesAny(text, [
        "already develop",
        "already build",
        "develop on cardano",
        "build cardano",
        "developpe sur cardano",
        "cardano dev",
        "cardano applications",
      ]) &&
      includesAny(text, [
        "smart contract",
        "smart contracts",
        "validator",
        "validators",
      ]),
    result: {
      intentId: "build",
      directionId: "build",
      devExperience: "cardano",
      specializationTrack: "smart-contracts",
      confidence: "high",
    },
  },
  {
    test: (text) =>
      includesAny(text, [
        "have ada",
        "wallet",
        "portefeuille",
        "j'ai de l'ada",
        "j ai de l ada",
      ]) && includesAny(text, ["stak", "deleg"]),
    result: {
      intentId: "staking",
      directionId: "use",
      familiarity: "user",
      confidence: "high",
    },
  },
  {
    test: (text) =>
      includesAny(text, ["particip", "govern", "gouvernance", "participer"]) &&
      text.includes("cardano"),
    result: {
      intentId: "governance",
      directionId: "govern",
      familiarity: "user",
      confidence: "high",
    },
  },
  {
    test: (text) =>
      includesAny(text, [
        "video",
        "videos",
        "educational content",
        "contenu educatif",
        "creator",
        "createur",
        "crée",
      ]) && includesAny(text, ["contribu", "cardano", "content"]),
    result: {
      intentId: "contribute",
      directionId: "contribute",
      roleId: "content-creator",
      familiarity: "contributor",
      confidence: "high",
    },
  },
  {
    test: (text) =>
      includesAny(text, ["spo", "stake pool operator", "operateur de pool"]),
    result: { intentId: "infrastructure", directionId: "run", confidence: "medium" },
  },
];

export function interpretWithFixtures(
  input: string,
  _locale: InterpretApiLocale,
): InterpretationResult {
  void _locale;
  const text = normalize(input);
  if (!text) return createFallbackInterpretation();

  if (NON_CARDANO_PATTERNS.some((pattern) => pattern.test(text))) {
    return createNonCardanoInterpretation();
  }

  if (AMBIGUOUS_PATTERNS.some((pattern) => pattern.test(text))) {
    return detectClarificationNeeded({
      confidence: "low",
      ambiguous: true,
      needsClarification: { questionId: "achievement" },
    });
  }

  for (const pattern of FIXTURE_PATTERNS) {
    if (pattern.test(text)) {
      return detectClarificationNeeded({
        confidence: pattern.result.confidence ?? "medium",
        ...pattern.result,
      });
    }
  }

  return createFallbackInterpretation();
}

export class FixtureInterpretationProvider implements InterpretationProvider {
  async interpret(
    text: string,
    locale: InterpretApiLocale,
  ): Promise<InterpretationResult> {
    return interpretWithFixtures(text, locale);
  }
}
