import "server-only";
import fs from "node:fs";
import path from "node:path";
import { MACHZORIM, type MachzorBook, type MachzorService } from "./machzor-books";
import { getLiveParts } from "./sefaria";
import { bare, segments, type SdSeg } from "./siddur";
import { sanitizeHtml, splitLong } from "./text-utils";

let local: Record<string, string[]> | null = null;
/** הנוסחים השמורים אצלנו: מפתח החלק כמו ב-machzor.json, ובסליחות מספר הקטע הראשון */
function localParts(): Record<string, string[]> {
  if (local) return local;
  const read = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "siddur", f), "utf8"));
  const seder = MACHZORIM.find((b) => b.id === "selichot")!.services[0].parts;
  const sel = read("selichot.json").parts as { x: string[] }[];
  const sid = (read("edot-hamizrach.json").groups as { id: string; parts: { x: string[] }[] }[]).flatMap((g) => g.parts.map((p, i): [string, string[]] => [`sid:${g.id}:${i}`, p.x]));
  local = { ...Object.fromEntries(sid), ...(read("machzor.json").parts as Record<string, string[]>), ...Object.fromEntries(seder.map(([k], i) => [k, sel[i].x])) };
  return local;
}

/** הפסקאות של כל חלק. חלק שלא נטען (רק שלושה קטעים בראש השנה, שנטענים מ-Sefaria) חוזר ריק */
export async function serviceTexts(b: MachzorBook, s: MachzorService): Promise<string[][]> {
  const mine = localParts();
  const live = s.parts.map(([r]) => r).filter((r) => !mine[r]).map((r) => `${b.en}, ${r}`);
  const got = live.length ? await getLiveParts(live) : {};
  return s.parts.map(([r]) => mine[r]?.map(sanitizeHtml) ?? got[`${b.en}, ${r}`] ?? []);
}

/** כוונת השם שאחרי שם הוי״ה, כמו בסידורים: מוסתרת עד שמבקשים אותה */
const kavana = (h: string) => h.replace(/מספר יאהדונהי/g, "\u0001").replace(/\s*<span class="sd-ins">\s*יאהדונהי\s*<\/span>|\s*יאהדונהי/g, '<span class="sd-kav"> יאהדונהי</span>').replace(/\u0001/g, "מספר יאהדונהי");

export async function loadService(b: MachzorBook, s: MachzorService): Promise<{ he: string; segs: SdSeg[] }[]> {
  const texts = await serviceTexts(b, s);
  // הסימון לפי היום שייך לסידור; במחזור כל הנוסח נאמר, ולכן בלי תנאים
  return s.parts.map(([r, he], i) => ({ he, segs: segments({ id: r, he, ref: r, x: texts[i].flatMap(splitLong) }).map((g) => ({ ...g, cond: null, html: kavana(g.html.replace(/ data-(?:cond|label)="[^"]*"/g, "")) })) }));
}

export interface PrayerHit { href: string; group: string; part: string; snippet: string }
const index = new Map<string, string[]>();

/** חיפוש בכל המחזורים והסליחות. pending: קטע בראש השנה עוד לא הגיע מ-Sefaria */
export async function searchMachzor(q: string, max = 40): Promise<{ hits: PrayerHit[]; pending: boolean }> {
  const n = bare(q);
  if (n.length < 2) return { hits: [], pending: false };
  let pending = false;
  const late = new Promise<null>((r) => setTimeout(() => r(null), 1500));
  const hits: PrayerHit[] = [];
  const seen = new Set(MACHZORIM.flatMap((b) => b.services.flatMap((s) => s.parts.map(([r]) => r).filter((r) => r.startsWith("sid:")))));
  for (const b of MACHZORIM) for (const s of b.services) {
    const key = `${b.id}/${s.id}`;
    let xs = index.get(key);
    if (!xs) {
      const t = await Promise.race([serviceTexts(b, s), late]);
      if (!t || t.some((x) => !x.length)) pending = true;
      if (!t) continue;
      xs = t.map((x) => bare(x.join(" ").replace(/<small>\s*יאהדונהי\s*<\/small>|יאהדונהי/g, " ")));
      if (xs.every(Boolean)) index.set(key, xs);
    }
    s.parts.forEach(([r, he], i) => {
      if (seen.has(r)) return; // אותו חלק מופיע בכמה חגים, ובסידור מחפשים בנפרד
      const at = xs![i].indexOf(n);
      if (at < 0 && !bare(he).includes(n)) return;
      const from = Math.max(0, at - 50);
      seen.add(r);
      hits.push({ href: `/machzor/${key}#p${i + 1}`, group: b.services.length > 1 ? `${b.he}, ${s.g ? `${s.g}, ` : ""}${s.he}` : b.he, part: he, snippet: (from ? "…" : "") + xs![i].slice(from, from + 150) });
    });
  }
  // שם החלק קודם לציטוט מתוכו
  hits.sort((a, c) => Number(bare(c.part).includes(n)) - Number(bare(a.part).includes(n)));
  return { hits: hits.slice(0, max), pending };
}
