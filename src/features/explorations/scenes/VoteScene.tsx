import { useState } from "react";
import type { SceneProps } from "./scene";

type Status = "waiting" | "refused" | "ready" | "withdrawn";

export function VoteScene({ text, onDone }: SceneProps) {
  const [status, setStatus] = useState<Status>("waiting");
  const hasVote = status === "ready" || status === "withdrawn";

  const withdraw = () => {
    if (!hasVote) {
      setStatus("refused");
      return;
    }
    setStatus("withdrawn");
    onDone();
  };

  return (
    <>
      <p className="scene-box m-0 font-semibold" aria-live="polite">
        {text[status]}
      </p>
      <div className="scene-actions">
        <button
          type="button"
          className="btn-secondary"
          disabled={status === "withdrawn"}
          onClick={withdraw}
        >
          {text.withdraw}
        </button>
        {status === "refused" ? (
          <>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setStatus("ready")}
            >
              {text.delegateVote}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setStatus("ready")}
            >
              {text.abstain}
            </button>
          </>
        ) : null}
      </div>
    </>
  );
}
