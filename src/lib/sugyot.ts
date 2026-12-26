import data from "@/data/sugyot.json";
import { studyHref, heRefFromUrl } from "./refs";
export type StepKind = "מ" | "ק" | "ת" | "ר" | "ד" | "ס";
export interface Sugya { r: string; t: string; a: string; q: string; n: number; s: [StepKind, string][] }
export const SUGYOT = data as Sugya[];
export const STEP: Record<StepKind, string> = { מ: "המקור", ק: "שאלה", ת: "תשובה", ר: "ראיה", ד: "מחלוקת", ס: "מה יוצא" };
export const sugyaOf = (r: string) => SUGYOT.find((x) => x.r === r) ?? null;
export const sugyaPlace = (x: Sugya) => heRefFromUrl(x.r) ?? x.r;
export const sugyaStudy = (x: Sugya) => studyHref(x.r) + (x.n ? `.${x.n}` : "");

type Sage = [he: string, role: string, gen: string, place: string, teacher: string, pupils: string, about: string, ref: string];
/** החכמים שנזכרים במהלך, עם הדור שלהם. שם ארוך קודם לקצר, כדי ש״רבי יהודה״ לא ייתפס בתוך ״רבי יהודה נשיאה״ */
export function sugyaSages(x: Sugya, all: Sage[]): { he: string; role: string; gen: string; place: string }[] {
  let t = ` ${x.s.map((s) => s[1]).join(" ")} `; const out: (ReturnType<typeof sugyaSages>[number] & { at: number })[] = [];
  for (const [he, role, gen, place] of [...all].sort((a, b) => b[0].length - a[0].length)) {
    const m = new RegExp(`(^|[^א-ת״׳])([ובלשכמ]?)${he}(?=${/ /.test(he) ? "[^א-ת״׳]" : "[:.,;?!]"}|$)`).exec(t); if (!m) continue;
    out.push({ he, role, gen, place, at: m.index }); t = t.split(he).join("_".repeat(he.length));
  }
  return out.sort((a, b) => a.at - b.at).map(({ he, role, gen, place }) => ({ he, role, gen, place }));
}
