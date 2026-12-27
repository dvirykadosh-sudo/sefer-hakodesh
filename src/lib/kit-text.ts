import { mishnahText, slugOf, tractate } from "./mishnah-local";
import { softName } from "./puzzles";
import { heRefFromUrl } from "./refs";
import { plainText } from "./tanakh-local";
import { passage } from "./tanakh-sets";
import { stripHtml } from "./text-utils";
import { toHebrewNumeral } from "./refs";
export interface KitText { he: string; href: string; v: { n: string; t: string }[] }
/** טקסט המקור מן הקבצים שבאתר. null אם המקור אינו קיים, ובדיקה אוטומטית עוברת על כולם */
export function kitText(ref: string): KitText | null {
  const [slug, c, r = "1"] = ref.split("."), [a, b = a] = r.split("-").map(Number), ch = Number(c), num = `${toHebrewNumeral(a)}${b > a ? "–" + toHebrewNumeral(b) : ""}`, m = tractate(slug);
  const he = `${heRefFromUrl(`${slug}.${c}`)}, ${num}`, href = `/study/${slug}.${c}.${a}`;
  if (m && slugOf(m) === slug) { const l = mishnahText(m)[ch - 1]?.slice(a - 1, b); return l?.length ? { he, href, v: l.map((t, i) => ({ n: toHebrewNumeral(a + i), t: softName(stripHtml(t)) })) } : null; }
  const p = passage(slug.replace(/_/g, " "), ch, a, b);
  return p?.verses.length ? { he, href, v: p.verses.map((x, i) => ({ n: toHebrewNumeral(a + i), t: softName(plainText(x.t).replace(/\u034f/g, "")) })) } : null;
}
