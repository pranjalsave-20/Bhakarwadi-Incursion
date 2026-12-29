"use client";
import { useRef, useState, type ReactNode } from "react";

const HOLD_MS = 1200;

/** A commitment needs a held press. Works with a pointer, Space or Enter. */
export function HoldButton({ onHold, disabled, children }: { onHold: () => void; disabled?: boolean; children: ReactNode }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = () => {
    if (disabled || holding) return;
    setHolding(true);
    timer.current = setTimeout(() => { setHolding(false); onHold(); }, HOLD_MS);
  };
  const stop = () => { clearTimeout(timer.current); setHolding(false); };
  return (
    <button
      type="button" className="btn hold" data-holding={holding} disabled={disabled}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onBlur={stop} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={stop}
    >
      <span>{children}</span>
    </button>
  );
}
