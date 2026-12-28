import { useTranslation } from "react-i18next";
import type { ClarificationQuestionId } from "../../../content/schemas/interpretation";
import type { ClarificationPrompt } from "@/domain/navigation/clarification-prompt";

interface ClarificationPanelProps {
  prompt: ClarificationPrompt;
  onAnswer: (questionId: ClarificationQuestionId, answer: string) => void;
  onOpenGuided: () => void;
  onTryAgain: () => void;
}

export function ClarificationPanel({
  prompt,
  onAnswer,
  onOpenGuided,
  onTryAgain,
}: ClarificationPanelProps) {
  const { t } = useTranslation();

  return (
    <div
      className="discovery-panel"
      role="region"
      aria-live="polite"
      aria-labelledby="discovery-clarification-title"
    >
      <h3
        id="discovery-clarification-title"
        className="type-body font-bold text-[var(--color-text-primary)]"
      >
        {prompt.question}
      </h3>
      <div className="mt-4 flex flex-col gap-2">
        {prompt.options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="rounded-lg border border-[var(--color-border)] px-4 py-3 text-left type-body text-[var(--color-text-primary)] hover:border-[var(--color-brand-text)]"
            onClick={() => onAnswer(prompt.questionId, option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn-secondary" onClick={onOpenGuided}>
          {t("discovery.openGuided")}
        </button>
        <button type="button" className="btn-secondary" onClick={onTryAgain}>
          {t("discovery.tryAnotherGoal")}
        </button>
      </div>
    </div>
  );
}
