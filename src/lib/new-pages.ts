import { createLocalStore } from "./local-store";
/** דפים חדשים שמסומנים בתפריט עד שנכנסים אליהם או ל״מה חדש״ */
export const NEW_PAGES = ["/invite", "/teach/class", "/family-days", "/maaser", "/calendar/wall", "/gabbai", "/dvar/write", "/forms", "/moon", "/mishlei", "/alef-bet", "/verse-diff", "/tehillim/share", "/teach/wait", "/tefilot", "/camp", "/verse-cards", "/timer", "/family/bless", "/pesukim", "/parallels", "/kings", "/play", "/card", "/gallery", "/display", "/year", "/bracha", "/questions", "/sayings", "/wall", "/easy", "/choshen"];
export const seenPages = createLocalStore<string[]>("sefer:seen-pages", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string").slice(-200) : []));
export const markSeen = (path: string) => {
  const add = path === "/changelog" ? NEW_PAGES : NEW_PAGES.includes(path) ? [path] : [];
  if (add.some((p) => !seenPages.get().includes(p))) seenPages.set((l) => [...new Set([...l, ...add])]);
};
