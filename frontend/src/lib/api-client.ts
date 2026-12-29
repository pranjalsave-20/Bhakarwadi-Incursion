import { switchTo } from "./session";

export const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000") + "/api/v1";

export class ApiError extends Error {
  constructor(message: string, public status: number, public body?: unknown) { super(message); }
}

async function raw(path: string, method: string, body?: unknown) {
  try {
    return await fetch(API + path, {
      method, credentials: "include", // the session lives in an HttpOnly cookie
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check that the backend is running, then try again.", 0);
  }
}

async function fail(res: Response): Promise<never> {
  const body = await res.json().catch(() => null);
  throw new ApiError(body?.error?.message ?? "Something went wrong. Try again.", res.status, body);
}

/** Calls the API as whoever is signed in. */
export async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await raw(path, method, body);
  if (res.status === 401 && !path.startsWith("/auth/")) {
    const here = window.location.pathname + window.location.search;
    switchTo(`/login?next=${encodeURIComponent(here)}`);
  }
  if (!res.ok) await fail(res);
  return res.status === 204 ? (null as T) : res.json();
}

/** Reads a server-sent event stream from a POST request. */
export async function stream(path: string, onEvent: (e: Record<string, unknown>) => void) {
  const res = await raw(path, "POST");
  if (!res.ok || !res.body) return fail(res);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    const parts = buffer.split("\n\n");
    buffer = parts.pop()!;
    for (const p of parts) if (p.startsWith("data: ")) onEvent(JSON.parse(p.slice(6)));
  }
}
