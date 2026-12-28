import { useState } from "react";
import type { SceneProps } from "./scene";

const CLUES = [
  { id: "fee", suffix: "Fee" },
  { id: "saturation", suffix: "Saturation" },
  { id: "blocks", suffix: "Blocks" },
];
const POOLS = ["pool1", "pool2", "pool3"];

export function PoolsScene({ text, onDone }: SceneProps) {
  const [revealed, setRevealed] = useState<string[]>([]);
  const latest = revealed[revealed.length - 1];

  const reveal = (clueId: string) => {
    const next = [...revealed.filter((id) => id !== clueId), clueId];
    setRevealed(next);
    if (next.length === CLUES.length) onDone();
  };

  return (
    <>
      <div className="scene-actions">
        {CLUES.map((clue) => (
          <button
            key={clue.id}
            type="button"
            className="btn-secondary"
            aria-pressed={revealed.includes(clue.id)}
            onClick={() => reveal(clue.id)}
          >
            {text[clue.id]}
          </button>
        ))}
      </div>
      <p className="mt-4 mb-0 min-h-[3rem]" aria-live="polite">
        {latest ? text[`${latest}Help`] : null}
      </p>
      <div className="scene-grid scene-grid--three mt-3">
        {POOLS.map((pool) => (
          <div key={pool} className="scene-box">
            <p className="m-0 text-lg font-bold">{text[pool]}</p>
            <dl className="mt-2 mb-0 grid grid-cols-3 gap-2 sm:grid-cols-1">
              {CLUES.map((clue) => (
                <div key={clue.id}>
                  <dt className="scene-box__label">{text[clue.id]}</dt>
                  <dd className="m-0 font-semibold">
                    {revealed.includes(clue.id)
                      ? text[`${pool}${clue.suffix}`]
                      : text.hidden}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="scene-hint">{text.fictional}</p>
    </>
  );
}
