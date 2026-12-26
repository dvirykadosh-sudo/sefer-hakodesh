import { nameFits, PEOPLE } from "@/data/tanakh-names";
import { localBook, plainText, TANAKH, verseRef } from "./tanakh-local";
const strip = (w: string) => w.replace(/[^א-ת]/g, "");
const ok = (raw: string, name: string) => nameFits(name, raw);
/** שמות שבספרים אחרים הם מילה רגילה */
const ONLY: Record<string, string[]> = { מנוח: ["Judges"], שרי: ["Genesis"], דינה: ["Genesis"], תמר: ["Genesis", "II Samuel", "Ruth", "I Chronicles"], שרה: ["Genesis", "Isaiah"], ושתי: ["Esther"], לבן: ["Genesis"], קטורה: ["Genesis", "I Chronicles"], רחל: ["Genesis", "I Samuel", "Jeremiah", "Ruth"], מלאכי: ["Malachi"], רות: ["Ruth"], כליון: ["Ruth"], דבורה: ["Genesis", "Judges"] };
const inBook = (p: string | null, en: string) => (p && ONLY[p] && !ONLY[p].includes(en) ? null : p);
/** שם האדם שבמילה, גם עם אות שימוש לפניו */
export function personIn(raw: string): string | null {
  const w = strip(raw);
  if (PEOPLE.has(w)) return ok(raw, w) ? w : null;
  const r = w.replace(/^(?:ו?[לבכמ]|ו)/, "");
  return r !== w && PEOPLE.has(r) && ok(raw, r) ? r : null;
}
/** כתיבים שונים של אותו אדם */
const SAME: Record<string, string> = { זבלון: "זבולן", בנימן: "בנימין", פינחס: "פנחס", ישעיה: "ישעיהו", ירמיה: "ירמיהו", חזקיה: "חזקיהו", נבוכדראצר: "נבוכדנאצר", אברם: "אברהם", שרי: "שרה" };
export const person = (raw: string) => { const p = personIn(raw); return p && (SAME[p] ?? p); };
const words = (h: string) => plainText(h).replace(/־/g, " ").split(/\s+/).filter(Boolean);
export interface Character { name: string; total: number; ch: number[]; first: string }
const cache = new Map<string, Character[]>();
/** מי מופיע בספר, ובכמה פסוקים בכל פרק */
export function characters(en: string): Character[] {
  if (!cache.has(en)) {
    const b = localBook(en) ?? [], m = new Map<string, Character>();
    b.forEach((c, i) => c.forEach((h, v) => { for (const p of new Set(words(h).map((w) => inBook(person(w), en)).filter((x): x is string => !!x))) { let x = m.get(p); if (!x) m.set(p, (x = { name: p, total: 0, ch: b.map(() => 0), first: `${en.replace(/ /g, "_")}.${i + 1}.${v + 1}` })); x.total++; x.ch[i]++; } }));
    cache.set(en, [...m.values()].sort((a, z) => z.total - a.total));
  }
  return cache.get(en)!;
}
export interface Said { from: string; to: string; ref: string; he: string; t: string }
let said: Said[] | null = null;
const who = (raw: string, en: string) => { const w = strip(raw); return w === "יהוה" || w === "אלהים" || w === "האלהים" ? "ה׳" : inBook(person(raw), en); };
/** מי אמר למי: רק כשהפסוק אומר בפירוש את שם הדובר ואת שם השומע */
export function whoSaid(): Said[] {
  return (said ??= TANAKH.flatMap((b) => (localBook(b.en) ?? []).flatMap((c, ci) => c.flatMap((h, vi) => {
    const w = words(h), out: Said[] = [];
    w.forEach((x, i) => {
      if (!/^(ויאמר|ותאמר|ויאמרו|וידבר|אמר|ויקרא|ותקרא|ויצו)$/.test(strip(x))) return;
      const from = who(w[i + 1] ?? "", b.en);
      if (!from || /^[לבכמ]/.test(strip(w[i + 1])) && !PEOPLE.has(strip(w[i + 1])) && from !== "ה׳") return;
      for (let k = i + 2; k < Math.min(w.length, i + 6); k++) {
        const s = strip(w[k]), n = s === "אל" || s === "את" ? who(w[k + 1] ?? "", b.en) : /^ל/.test(s) ? inBook(person(w[k]), b.en) : null;
        if (s === "את" && !/ויצו|קרא/.test(strip(x))) break;
        if (n && n !== from) { const ref = `${b.en.replace(/ /g, "_")}.${ci + 1}.${vi + 1}`; out.push({ from, to: n, ref, he: verseRef(ref), t: plainText(h) }); break; }
        // רק תואר או שם אב בין הדובר לשומע; אחרת זה כבר תוכן הדברים
        if (s === "אל" || !/^(אלהים|האלהים|אלהי|ישראל|בן|המלך|מלך|הנביא|הכהן|צבאות|אדני|עוד|לאמר)$/.test(s) && strip(w[k - 1]) !== "בן" && strip(w[k - 1]) !== "מלך") break;
      }
    });
    return out;
  }))));
}
