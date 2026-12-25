import { createLocalStore } from "./local-store";

/** הדפים האחרונים שביקרתם בהם, לתפריט ״כל האתר״. נשמר רק בדפדפן */
export const recentPages = createLocalStore<{ href: string; t: string }[]>("sefer:recent-pages", []);
export function rememberPage(href: string, title: string): void {
  const t = title.replace(/\s*[·—|].*$/, "").trim().slice(0, 40);
  if (href === "/" || href.startsWith("/admin") || !t) return;
  recentPages.set([{ href, t }, ...recentPages.get().filter((r) => r.href !== href && r.t !== t)].slice(0, 8));
}
