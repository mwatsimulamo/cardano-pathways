import { useState } from "react";
import { fill, type SceneProps } from "./scene";

const SPEND = 30;

export function WalletScene({ text, onDone }: SceneProps) {
  const [balance, setBalance] = useState(100);
  const [delegated, setDelegated] = useState(false);

  return (
    <>
      <div className="scene-grid" aria-live="polite">
        <div className="scene-box">
          <p className="scene-box__label">{text.wallet}</p>
          <p className="scene-box__value">{balance} ADA</p>
        </div>
        <div className="scene-box">
          <p className="scene-box__label">{text.pool}</p>
          <p className="m-0">{text.received}</p>
          <p className="m-0 font-semibold text-[var(--line-ink)]">
            {fill(text.weight, { amount: delegated ? balance : 0 })}
          </p>
        </div>
      </div>
      <div className="scene-actions">
        <button
          type="button"
          className="btn-secondary"
          disabled={delegated}
          onClick={() => setDelegated(true)}
        >
          {text.delegate}
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={!delegated || balance < SPEND}
          onClick={() => {
            setBalance(balance - SPEND);
            onDone();
          }}
        >
          {text.spend}
        </button>
      </div>
      <p className="scene-hint">{text.simplified}</p>
    </>
  );
}
