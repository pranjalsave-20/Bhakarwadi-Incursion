"use client";
import { useState } from "react";
import { ApiError, call } from "@/lib/api-client";

const PATH = "/company/papers/java-backend/booklets/B-202/identity";

export function TryName() {
  const [reply, setReply] = useState<{ status: number; body: unknown } | null>(null);
  const [busy, setBusy] = useState(false);
  const ask = async () => {
    setBusy(true);
    try {
      setReply({ status: 200, body: await call("company", PATH) });
    } catch (e) {
      const error = e as ApiError;
      setReply({ status: error.status, body: error.body ?? error.message });
    }
    setBusy(false);
  };
  return (
    <div className="wire">
      <code>GET {PATH}</code>
      <button className="btn solid" onClick={ask} disabled={busy}>Ask for the name</button>
      <pre aria-live="polite">{reply ? `${reply.status || "No reply"}\n${JSON.stringify(reply.body, null, 2)}` : "The reply will appear here."}</pre>
    </div>
  );
}
