import type { Role } from "@/types/api";

export const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000") + "/api/v1";

export class ApiError extends Error {
  constructor(message: string, public status: number, public body?: unknown) { super(message); }
}

const key = (role: Role) => `skillproof.${role}`;

/** Demo sign-in. For a student, `seat` takes over a synthetic candidate. */
export async function enter(role: Role, seat?: { campaign_id: string; alias: string }) {
  const res = await send("/enter", { method: "POST", body: JSON.stringify({ role, ...seat }) });
  sessionStorage.setItem(key(role), res.token);
}
export const signedIn = (role: Role) => !!sessionStorage.getItem(key(role));
export const leave = (role: Role) => sessionStorage.removeItem(key(role));

async function raw(path: string, init: RequestInit, role?: Role) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (role) headers.Authorization = `Bearer ${sessionStorage.getItem(key(role)) ?? ""}`;
  try {
    return await fetch(API + path, { ...init, headers });
  } catch {
    throw new ApiError("Cannot reach the server. Check that the backend is running, then try again.", 0);
  }
}

async function fail(res: Response): Promise<never> {
  const body = await res.json().catch(() => null);
  throw new ApiError(body?.error?.message ?? "Something went wrong. Try again.", res.status, body);
}

async function send(path: string, init: RequestInit = {}, role?: Role) {
  const res = await raw(path, init, role);
  if (!res.ok) await fail(res);
  return res.status === 204 ? null : res.json();
}

/** Calls the API as a role, signing in when there is no valid session. */
export async function call<T>(role: Role, path: string, method = "GET", body?: unknown): Promise<T> {
  if (!signedIn(role)) await enter(role);
  const init = { method, body: body === undefined ? undefined : JSON.stringify(body) };
  try {
    return await send(path, init, role);
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401) throw e;
    await enter(role);
    return send(path, init, role);
  }
}
export const open = <T,>(path: string): Promise<T> => send(path);

/** Reads a server-sent event stream from a POST request. */
export async function stream(role: Role, path: string, onEvent: (e: Record<string, unknown>) => void) {
  if (!signedIn(role)) await enter(role);
  const res = await raw(path, { method: "POST" }, role);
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
