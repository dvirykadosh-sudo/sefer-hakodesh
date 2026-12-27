import "server-only";
import LIST from "@/data/sages-list.json";
import { TIMELINE } from "@/data/timeline";
import { landSages, sets } from "./know-sets";
/** עמוד לכל מאה, מן השנה 900 בערך: מי חי בה, אילו ספרים נכתבו ומה אירע. נבנה מן הרשימות שבאתר */
export interface Century { n: number; events: { y: number; t: string; x: string }[]; sages: { n: string; place: string; books: string; from: number; to: number }[]; also: { n: string; place: string }[] }
const HE: Record<string, number> = { "י": 10, "כ": 20 }, ONE = "אבגדהוזחט";
const num = (s: string) => [...s.replace(/[״׳]/g, "")].reduce((a, c) => a + (HE[c] ?? (ONE.indexOf(c) + 1)), 0);
let mem: Century[] | null = null;
export function centuries(): Century[] {
  if (mem) return mem;
  const by = new Map<number, Century>(), at = (n: number) => { let c = by.get(n); if (!c) by.set(n, (c = { n, events: [], sages: [], also: [] })); return c; }, cen = (y: number) => Math.ceil(y / 100);
  for (const e of TIMELINE) for (const i of e.items) { const y = Number(/(?<![\d–])(\d{3,4})(?=[^\d]|$)/.exec(i.x)?.[1] ?? /שנת (70)/.exec(i.x)?.[1] ?? 0); if (y && !/לפני הספירה/.test(i.x)) at(cen(y)).events.push({ y, t: i.t, x: i.x }); }
  // חכם נמנה במאה שבה חי את רוב שנותיו הבוגרות: אמצע הדרך בין גיל שלושים לפטירה
  const seen = new Set<string>(), years = new Set<string>(), put = (n: string, place: string, books: string, a: number, b: number) => { if (seen.has(n) || years.has(`${a}-${b}`) || !a || !b) return; seen.add(n); years.add(`${a}-${b}`); n.split(", ").forEach((x) => seen.add(x)); at(cen(Math.min(b, (a + 30 + b) / 2))).sages.push({ n, place, books, from: a, to: b }); };
  for (const s of landSages()) put(s.n, s.place, s.books, s.a, s.b);
  const PERSON: Record<string, string> = { "הטור": "רבי יעקב בעל הטורים", "שולחן ערוך הרב": "רבי שניאור זלמן מלאדי", "המשנה ברורה": "החפץ חיים", "הט״ז": "הט״ז, רבי דוד הלוי" };
  for (const { f } of sets("poskim")) { const m = /(\d{3,4})-~?(\d{3,4})/.exec(f[1]); if (m) put(PERSON[f[0]] ?? f[0], "", f[2], Number(m[1]), Number(m[2])); }
  for (const [n, , era, place] of LIST as string[][]) for (const m of era.matchAll(/ה־([א-ת]+[״׳]?[א-ת]?|\d+)/g)) { const c = /\d/.test(m[1]) ? Number(m[1]) : num(m[1]); if (c && !seen.has(n)) at(c).also.push({ n, place }); }
  mem = [...by.values()].sort((a, b) => a.n - b.n);
  for (const c of mem) { c.events.sort((a, b) => a.y - b.y); c.sages.sort((a, b) => a.from - b.from); }
  return mem;
}
