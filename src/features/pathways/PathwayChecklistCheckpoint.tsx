import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { ResolvedPathwayChecklistCheckpoint } from "../../../content/schemas/content";

interface PathwayChecklistCheckpointProps {
  checkpoint: ResolvedPathwayChecklistCheckpoint;
  registerRef: (sectionId: string, node: HTMLElement | null) => void;
  onContinue: () => void;
}

export function PathwayChecklistCheckpoint({
  checkpoint,
  registerRef,
  onContinue,
}: PathwayChecklistCheckpointProps) {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());

  const toggleItem = (itemId: string) => {
    setCheckedIds((current) => {
      const next = new Set(current);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  return (
    <section
      id="pathway-checkpoint"
      data-section-id="checkpoint"
      ref={(node) => registerRef("checkpoint", node)}
      className="pathway-checkpoint"
      aria-labelledby="pathway-checkpoint-title"
    >
      <header className="pathway-checkpoint__header">
        <h2
          id="pathway-checkpoint-title"
          className="pathway-checkpoint__title type-label"
        >
          {checkpoint.title}
        </h2>
        <p className="pathway-checkpoint__intro type-support">{checkpoint.intro}</p>
      </header>

      <ul className="pathway-checkpoint__list p-0 list-none">
        {checkpoint.items.map((item) => {
          const checked = checkedIds.has(item.id);
          const inputId = `pathway-checkpoint-${item.id}`;

          return (
            <li key={item.id} className="pathway-checkpoint__item">
              <input
                id={inputId}
                type="checkbox"
                className="pathway-checkpoint__checkbox"
                checked={checked}
                onChange={() => toggleItem(item.id)}
              />
              <label htmlFor={inputId} className="pathway-checkpoint__label type-body">
                {item.label}
              </label>
            </li>
          );
        })}
      </ul>

      <div className="pathway-checkpoint__actions">
        <button
          type="button"
          className="btn-secondary pathway-checkpoint__continue"
          onClick={onContinue}
        >
          {checkpoint.continueLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
