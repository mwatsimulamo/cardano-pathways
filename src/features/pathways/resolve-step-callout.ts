import type { ResolvedStep } from "../../../content/schemas/content";

export type CalloutVariant = "insight" | "warning" | "action";

export interface StepCallout {
  labelKey: string;
  content: string;
  variant: CalloutVariant;
}

export function isSecurityParagraph(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("never share") ||
    lower.includes("recovery phrase") ||
    lower.includes("recovery words") ||
    lower.includes("seed phrase") ||
    lower.includes("private key") ||
    lower.includes("ne partagez jamais") ||
    lower.includes("ne devez jamais partager") ||
    lower.includes("phrase secrète") ||
    lower.includes("phrase de récupération")
  );
}

export function resolveInsightCallout(step: ResolvedStep): StepCallout | null {
  const content = step.whyItMatters.trim();
  if (!content) return null;

  const stepId = step.id;
  let labelKey = "pathway.reading.keyIdea";

  if (stepId.includes("research") || stepId.includes("evaluate")) {
    labelKey = "pathway.reading.whatToLookFor";
  }

  return { labelKey, content, variant: "insight" };
}

export function resolveActionCallout(step: ResolvedStep): StepCallout | null {
  const content = step.action.trim();
  if (!content) return null;

  const actionLower = content.toLowerCase();
  let labelKey = "pathway.reading.yourNextStep";
  let variant: CalloutVariant = "action";

  if (isSecurityParagraph(content)) {
    labelKey = "pathway.reading.beforeYouContinue";
    variant = "warning";
  } else if (
    actionLower.includes("never share") ||
    actionLower.includes("recovery phrase") ||
    actionLower.includes("private key")
  ) {
    labelKey = "pathway.reading.beforeYouDelegate";
    variant = "warning";
  }

  return { labelKey, content, variant };
}
