import "server-only";
import { alonEssay, alonStory, HOLIDAYS, KID, kidTopic, parashot } from "./alon";
import { addDays, parseIso, toIso, todayIso } from "./halacha-days";
import { isoOf, parashaOf, utc } from "./hebrew-year";
import { nextHoliday } from "./holidays";
import { nextFriday } from "./zmanim";
/** השבתות והחגים הקרובים, עם חומר לכל אחד */
export function coming(days: number): { iso: string; id: string; he: string; code?: string }[] {
  const now = todayIso(), end = addDays(now, days), out: { iso: string; id: string; he: string; code?: string }[] = [], P = parashot();
  for (let s = addDays(toIso(nextFriday(parseIso(now)!)), 1); s <= end; s = addDays(s, 7)) { const n = parashaOf(utc(s)); if (n.length) out.push({ iso: s, id: P[n[0] - 1].id, he: `פרשת ${n.map((x) => P[x - 1].he).join("־")}`, code: P[n[0] - 1].code }); }
  for (const h of HOLIDAYS) { const iso = isoOf(nextHoliday(h.id, now)); if (iso <= end) out.push({ iso, id: h.id, he: h.he }); }
  return out.sort((a, b) => a.iso.localeCompare(b.iso));
}
/** הפרשה שנבחרה או הקרובה */
export function pick(id?: string) { const P = parashot(); return P.find((p) => p.id === id) ?? P.find((p) => p.id === coming(40).find((x) => x.code)?.id) ?? P[0]; }
export function lesson(id: string, n = 0) { const p = parashot().find((x) => x.id === id)!, k = KID[id]; return { p, k, story: alonStory(p.code, id, n, false), essay: alonEssay(p.code, id, n, 200, 620), topic: kidTopic(id)! }; }
