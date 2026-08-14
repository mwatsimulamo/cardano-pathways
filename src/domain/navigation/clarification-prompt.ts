import type { ClarificationQuestionId } from "../../../content/schemas/interpretation";
import type { SupportedLocale } from "../../../content/schemas/content";
import { contentRepository } from "@/integrations/git-content/loader";

export interface ClarificationOption {
  id: string;
  label: string;
}

export interface ClarificationPrompt {
  questionId: ClarificationQuestionId;
  question: string;
  options: ClarificationOption[];
}

export function getClarificationPrompt(
  questionId: ClarificationQuestionId,
  locale: SupportedLocale,
): ClarificationPrompt | null {
  const guidedLocale = contentRepository.getGuidedFinderLocale(locale) ?? {};
  const ecosystemContext =
    contentRepository.getEcosystemGuidedContext(locale)?.contextual ?? {};
  const intentLabels = contentRepository.getDiscoveryIntentLabels(locale);
  const definition = contentRepository.getGuidedFinderDefinition();

  switch (questionId) {
    case "familiarity": {
      const block = guidedLocale.familiarity as {
        question: string;
        options: Record<string, string>;
      };
      const step = definition.steps.find((entry) => entry.id === "familiarity");
      return {
        questionId,
        question: block.question,
        options: (step?.optionIds ?? []).map((id) => ({
          id,
          label: block.options[id] ?? id,
        })),
      };
    }
    case "achievement": {
      const block = guidedLocale.achievement as { question: string };
      const step = definition.steps.find((entry) => entry.id === "achievement");
      return {
        questionId,
        question: block.question,
        options: (step?.optionIds ?? []).map((id) => ({
          id,
          label: intentLabels[id] ?? id,
        })),
      };
    }
    case "devExperience":
    case "contributeRole": {
      const copy = ecosystemContext[questionId] as {
        question: string;
        options: Record<string, string>;
      };
      const contextualStep = definition.steps.find(
        (entry) =>
          entry.id === "contextual" &&
          "questionId" in entry &&
          entry.questionId === questionId,
      );
      return {
        questionId,
        question: copy.question,
        options: (contextualStep?.optionIds ?? Object.keys(copy.options)).map((id) => ({
          id,
          label: copy.options[id] ?? id,
        })),
      };
    }
    default:
      return null;
  }
}
