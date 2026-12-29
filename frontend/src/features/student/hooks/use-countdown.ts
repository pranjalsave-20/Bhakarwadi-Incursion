"use client";
import { useEffect, useState } from "react";

/** Counts down using the server clock, so a wrong device clock does not matter. */
export function useCountdown(deadline: string, serverNow: string) {
  const [skew] = useState(() => new Date(serverNow).getTime() - Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const left = Math.max(0, Math.floor((new Date(deadline).getTime() - now - skew) / 1000));
  return { label: `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`, over: left === 0 };
}
