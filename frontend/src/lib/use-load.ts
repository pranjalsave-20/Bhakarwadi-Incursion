"use client";
import { useCallback, useEffect, useState } from "react";

/** Loads once per key and exposes reload. */
export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetcher = useCallback(() => load(), [key]);
  const reload = useCallback(async () => {
    try { setData(await fetcher()); setError(""); } catch (e) { setError((e as Error).message); }
  }, [fetcher]);
  useEffect(() => {
    let live = true;
    fetcher().then((d) => { if (live) { setData(d); setError(""); } }, (e: Error) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [fetcher]);
  return { data, error, reload, setData };
}
