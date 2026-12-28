import { useState } from "react";
import { fill, type SceneProps } from "./scene";

const EVENT_COUNT = 5;
const DAYS_PER_EPOCH = 5;

export function EpochsScene({ text, onDone }: SceneProps) {
  const [current, setCurrent] = useState(0);
  const last = EVENT_COUNT - 1;

  const advance = () => {
    const next = Math.min(current + 1, last);
    setCurrent(next);
    if (next === last) onDone();
  };

  return (
    <>
      <ol className="route-stops" aria-live="polite">
        {Array.from({ length: current + 1 }, (_, index) => (
          <li key={index} className="route-stops__stop">
            <span className="block font-bold text-[var(--line-ink)]">
              {fill(text.day, { day: index * DAYS_PER_EPOCH })}
            </span>
            {text[`event${index}`]}
          </li>
        ))}
      </ol>
      {current < last ? (
        <div className="scene-actions">
          <button type="button" className="btn-secondary" onClick={advance}>
            {text.advance}
          </button>
        </div>
      ) : null}
    </>
  );
}
