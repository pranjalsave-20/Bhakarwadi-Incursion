import type { Me, Role } from "@/types/api";

export const HOME: Record<Role, string> = { student: "/student", company: "/company", admin: "/admin" };

/** Only paths inside this site. Anything else could send a person to another website after sign-in. */
export const safeNext = (next: string | null, role: Role) =>
  next && /^\/(student|company|admin|team|settings)(\/|\?|$)/.test(next) && (!/^\/(student|company|admin)/.test(next) || next.startsWith(HOME[role])) ? next : HOME[role];

/**
 * Use whenever the signed-in person changes. Next keeps visited pages in memory,
 * so only a full load guarantees that nobody sees the previous person's data.
 */
export const switchTo = (path: string) => window.location.replace(path);

/** A hint for the public pages, so their header can say "Open my desk". It grants nothing. */
const KEY = "skillproof.home", EVENT = "skillproof-home";
export const rememberHome = (me: Me | null) => {
  if (me) localStorage.setItem(KEY, HOME[me.role]); else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
};
export const readHome = () => { const v = localStorage.getItem(KEY); return v && Object.values(HOME).includes(v) ? v : ""; };
export const watchHome = (cb: () => void) => { window.addEventListener(EVENT, cb); return () => window.removeEventListener(EVENT, cb); };
