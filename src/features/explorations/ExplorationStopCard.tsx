import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ExplorationStop } from "../../../content/schemas/exploration";
import { scenes } from "./scenes";

interface ExplorationStopCardProps {
  stop: ExplorationStop;
  /** Option already chosen on the pathway page. */
  initialOptionId?: string;
  isLast: boolean;
  onDone: () => void;
  onNext: () => void;
}

/** One stop: bet on an answer, try the scene, keep one sentence. */
export function ExplorationStopCard({
  stop,
  initialOptionId,
  isLast,
  onDone,
  onNext,
}: ExplorationStopCardProps) {
  const { t } = useTranslation();
  const [optionId, setOptionId] = useState(initialOptionId);
  const [done, setDone] = useState(false);
  const chosen = stop.options.find((option) => option.id === optionId);
  const Scene = scenes[stop.scene];

  const finish = () => {
    setDone(true);
    onDone();
  };

  return (
    <>
      <p className="type-support mt-3 text-[var(--color-text-secondary)]">
        {t("exploration.betHint")}
      </p>
      <div
        role="group"
        aria-labelledby="exploration-question"
        className="mt-4 grid gap-2.5"
      >
        {stop.options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="bet-option"
            aria-pressed={option.id === optionId}
            onClick={() => setOptionId(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <p className="type-body mt-6 mb-0 font-semibold" aria-live="polite">
        {chosen?.reply}
      </p>

      {chosen ? (
        <div className="exploration-reveal">
          <p className="mt-2 mb-5">{stop.tryIt}</p>
          <Scene text={stop.sceneText} onDone={finish} />
          {!done ? (
            <button type="button" className="text-button mt-5" onClick={finish}>
              {t("exploration.skip")}
            </button>
          ) : null}
        </div>
      ) : null}

      <div aria-live="polite">
        {done ? (
          <div className="exploration-note exploration-reveal">
            <p className="m-0 font-bold">{t("exploration.noteAdded")}</p>
            <p className="mt-1 mb-0">{stop.note}</p>
          </div>
        ) : null}
      </div>
      {done ? (
        <button type="button" className="btn-primary mt-5 gap-2" onClick={onNext}>
          {t(isLast ? "exploration.seeNotebook" : "exploration.next")}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      ) : null}
    </>
  );
}
