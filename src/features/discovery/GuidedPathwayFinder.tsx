import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import type { SupportedLocale } from "../../../content/schemas/content";
import type { GuidedAnswers } from "@/domain/navigation";
import { resolveContextualStepForAchievement } from "@/domain/navigation/guided-intent-resolver";

interface GuidedPathwayFinderProps {
  open: boolean;
  locale: SupportedLocale;
  onClose: () => void;
  onComplete: (answers: GuidedAnswers) => void;
}

type FlowStep = "familiarity" | "achievement" | "contextual";

export function GuidedPathwayFinder({
  open,
  locale,
  onClose,
  onComplete,
}: GuidedPathwayFinderProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const definition = contentRepository.getGuidedFinderDefinition();
  const localeCopy = contentRepository.getGuidedFinderLocale(locale) ?? {};
  const ecosystemContext =
    contentRepository.getEcosystemGuidedContext(locale)?.contextual ?? {};
  const intentLabels = contentRepository.getDiscoveryIntentLabels(locale);

  const [stepIndex, setStepIndex] = useState(0);
  const [familiarity, setFamiliarity] = useState<string | undefined>();
  const [achievement, setAchievement] = useState<string | undefined>();
  const [contextualAnswer, setContextualAnswer] = useState<string | undefined>();

  const contextualDef = useMemo(
    () => resolveContextualStepForAchievement(achievement),
    [achievement],
  );
  const contextualQuestionId =
    contextualDef && "questionId" in contextualDef
      ? contextualDef.questionId
      : undefined;

  const steps: FlowStep[] = contextualDef
    ? ["familiarity", "achievement", "contextual"]
    : ["familiarity", "achievement"];
  const currentStep = steps[stepIndex] ?? "familiarity";
  const totalSteps = contextualDef ? 3 : 2;

  const reset = useCallback(() => {
    setStepIndex(0);
    setFamiliarity(undefined);
    setAchievement(undefined);
    setContextualAnswer(undefined);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      closeButtonRef.current?.focus();
    }
    if (!open && dialog.open) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      handleClose();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  }, [handleClose]);

  const familiarityBlock = localeCopy.familiarity as {
    question: string;
    options: Record<string, string>;
  };
  const achievementBlock = localeCopy.achievement as { question: string };

  const finish = () => {
    const answers: GuidedAnswers = {
      familiarity: familiarity as GuidedAnswers["familiarity"],
      achievement,
      devExperience:
        contextualQuestionId === "devExperience"
          ? (contextualAnswer as GuidedAnswers["devExperience"])
          : undefined,
      contributeRole:
        contextualQuestionId === "contributeRole" ? contextualAnswer : undefined,
    };
    onComplete(answers);
    handleClose();
  };

  const goNext = () => {
    if (currentStep === "familiarity" && familiarity) {
      setStepIndex(1);
      return;
    }
    if (currentStep === "achievement" && achievement) {
      if (contextualDef) {
        setStepIndex(2);
      } else {
        finish();
      }
      return;
    }
    if (currentStep === "contextual" && contextualAnswer) {
      finish();
    }
  };

  const goBack = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  const familiarityStepDef = definition.steps.find((step) => step.id === "familiarity");
  const achievementStepDef = definition.steps.find((step) => step.id === "achievement");
  const contextualOptions = contextualDef?.optionIds ?? [];
  const contextualCopy = contextualQuestionId
    ? ecosystemContext[contextualQuestionId]
    : undefined;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="guided-finder-dialog w-[min(100%,28rem)] max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-0 shadow-lg backdrop:bg-black/40"
      onClose={handleClose}
    >
      <form
        method="dialog"
        className="flex flex-col p-6"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="type-support text-[var(--color-text-muted)]">
            {t("discovery.guidedStepOf", {
              current: Math.min(stepIndex + 1, totalSteps),
              total: totalSteps,
            })}
          </p>
          <button
            ref={closeButtonRef}
            type="button"
            className="btn-secondary shrink-0"
            onClick={handleClose}
          >
            {t("discovery.close")}
          </button>
        </div>

        {currentStep === "familiarity" && (
          <fieldset className="mt-6 border-0 p-0">
            <legend
              id={titleId}
              className="type-body font-bold text-[var(--color-text-primary)]"
            >
              {familiarityBlock.question}
            </legend>
            <div className="mt-4 flex flex-col gap-2">
              {(familiarityStepDef?.optionIds ?? []).map((optionId) => (
                <label
                  key={optionId}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--color-border)] px-4 py-3"
                >
                  <input
                    type="radio"
                    name="familiarity"
                    value={optionId}
                    checked={familiarity === optionId}
                    onChange={() => setFamiliarity(optionId)}
                  />
                  <span className="type-body">
                    {familiarityBlock.options[optionId]}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {currentStep === "achievement" && (
          <fieldset className="mt-6 border-0 p-0">
            <legend
              id={titleId}
              className="type-body font-bold text-[var(--color-text-primary)]"
            >
              {achievementBlock.question}
            </legend>
            <div className="mt-4 flex flex-col gap-2">
              {(achievementStepDef?.optionIds ?? []).map((optionId) => (
                <label
                  key={optionId}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--color-border)] px-4 py-3"
                >
                  <input
                    type="radio"
                    name="achievement"
                    value={optionId}
                    checked={achievement === optionId}
                    onChange={() => setAchievement(optionId)}
                  />
                  <span className="type-body">
                    {intentLabels[optionId] ?? optionId}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {currentStep === "contextual" && contextualCopy && (
          <fieldset className="mt-6 border-0 p-0">
            <legend
              id={titleId}
              className="type-body font-bold text-[var(--color-text-primary)]"
            >
              {contextualCopy.question}
            </legend>
            <div className="mt-4 flex flex-col gap-2">
              {contextualOptions.map((optionId) => (
                <label
                  key={optionId}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--color-border)] px-4 py-3"
                >
                  <input
                    type="radio"
                    name="contextual"
                    value={optionId}
                    checked={contextualAnswer === optionId}
                    onChange={() => setContextualAnswer(optionId)}
                  />
                  <span className="type-body">{contextualCopy.options[optionId]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {stepIndex > 0 && (
            <button type="button" className="btn-secondary" onClick={goBack}>
              {t("discovery.back")}
            </button>
          )}
          <button
            type="button"
            className="btn-primary"
            disabled={
              (currentStep === "familiarity" && !familiarity) ||
              (currentStep === "achievement" && !achievement) ||
              (currentStep === "contextual" && !contextualAnswer)
            }
            onClick={goNext}
          >
            {currentStep === "contextual" ||
            (currentStep === "achievement" && !contextualDef)
              ? t("discovery.guidedFinish")
              : t("discovery.guidedContinue")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
