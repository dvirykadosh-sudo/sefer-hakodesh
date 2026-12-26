import CHZ from "@/data/kid-chazal.json";
import { PROPHETS } from "@/data/kid-prophets";
import { WOMEN } from "@/data/tanakh-women";
import { HOLIDAYS, KID, parashot } from "./alon";
import { heRefFromUrl } from "./refs";
import { GROWN, STORIES, storyHref, storyRef } from "./stories";
export interface KidTale { t: string; x: string; ref: string; href: string; art: string; q?: string }
/** סיפורי חז״ל לילדים: עיבוד קצר במילים שלנו, עם מראה המקום */
export const CHAZAL: KidTale[] = (CHZ as [string, string, string, string, string][]).map(([t, r, art, x, q]) => ({ t, x, q, art, ref: heRefFromUrl(r), href: `/study/${r}` }));
/** מאגר סיפורי הלילה: פרשות, חגים, נביאים, נשות התנ״ך, חז״ל */
export function bedtime(): KidTale[] {
  const P = parashot().map((p) => ({ id: p.id, he: `פרשת ${p.he}`, k: KID[p.id] })), H = HOLIDAYS.map((h) => ({ id: h.id, he: h.he, k: h.kid }));
  const two = [...P, ...H].flatMap(({ id, he, k }) => [{ t: he, x: k.a, ref: he, href: `/kids/${id}`, art: k.mo[0], q: k.q[0]?.[0] }, { t: `${he}: ההמשך`, x: k.b, ref: he, href: `/kids/${id}`, art: k.mo[1] ?? k.mo[0], q: k.d }]);
  const u = (b: string, c: number, v?: number) => `${b.replace(/ /g, "_")}.${c}${v ? `.${v}` : ""}`;
  const pr = PROPHETS.map(([t, b, c, art, x]) => ({ t, x, art, ref: heRefFromUrl(u(b, c)), href: `/study/${u(b, c)}` }));
  const wo = WOMEN.map(([t, b, c, v, , x, y, q]) => ({ t, x: `${t} ${x} ${y}`, q, art: "heart", ref: heRefFromUrl(u(b, c)), href: `/study/${u(b, c, v)}` }));
  const st = STORIES.filter((s) => !GROWN.has(s.id)).map((s) => ({ t: s.t, x: s.tale, q: s.q[0], art: "book", ref: storyRef(s), href: storyHref(s) }));
  const l: KidTale[][] = [two, CHAZAL, pr, wo, st], out: KidTale[] = [], total = l.reduce((n, x) => n + x.length, 0);
  // שוזרים את המקורות זה בזה, כל אחד לפי חלקו היחסי
  const at = l.map(() => 0);
  while (out.length < total) { let b = 0, best = 2; l.forEach((x, i) => { const r = (at[i] + 0.5) / x.length; if (at[i] < x.length && r < best) { best = r; b = i; } }); out.push(l[b][at[b]++]); }
  return out;
}
export const dayNo = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
