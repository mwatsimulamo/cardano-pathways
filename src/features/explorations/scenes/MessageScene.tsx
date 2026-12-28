import { useState } from "react";
import { fill, type SceneProps } from "./scene";

const PARTS = ["part1", "part2", "part3", "part4"];
const WARNING_SIGNS = ["part1", "part2", "part3"];

export function MessageScene({ text, onDone }: SceneProps) {
  const [opened, setOpened] = useState<string[]>([]);
  const found = WARNING_SIGNS.filter((part) => opened.includes(part)).length;

  const open = (part: string) => {
    if (opened.includes(part)) return;
    const next = [...opened, part];
    setOpened(next);
    if (WARNING_SIGNS.every((sign) => next.includes(sign))) onDone();
  };

  return (
    <div className="scene-box" aria-live="polite">
      <p className="scene-box__label">{text.sender}</p>
      <ul className="m-0 mt-2 grid list-none gap-2 p-0">
        {PARTS.map((part) => (
          <li key={part}>
            <button
              type="button"
              className="scene-message"
              aria-pressed={opened.includes(part)}
              data-warning={
                opened.includes(part) && WARNING_SIGNS.includes(part) ? "" : undefined
              }
              onClick={() => open(part)}
            >
              {text[part]}
            </button>
            {opened.includes(part) ? (
              <p className="type-support mt-1 mb-2 pl-3">{text[`${part}Help`]}</p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="mt-3 mb-0 font-semibold">{fill(text.found, { count: found })}</p>
    </div>
  );
}
