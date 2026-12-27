import { bareWord, rng, shuffle, softName } from "./puzzles";
import { stripHtml } from "./text-utils";
/** מבחן מתוך הדף עצמו: כל שאלה נחתכת מן הטקסט, ולכן התשובה ודאית */
export interface DafExam { cloze: { t: string; a: string }[]; who: { t: string; a: string }[]; order: { t: string; n: number }[]; terms: { w: string; x: string }[] }
const TERMS: [string, string][] = [["תא שמע", "בוא ושמע: מביאים ראיה"], ["איבעיא להו", "נשאלה שאלה בבית המדרש"], ["מיתיבי", "מקשים ממקור תנאי"], ["ורמינהו", "מביאים מקור שסותר"], ["תנו רבנן", "פתיחה של ברייתא"], ["תניא", "מביאים ברייתא"], ["מנא הני מילי", "מאיפה לומדים את זה?"], ["מאי טעמא", "מה הטעם?"], ["קא משמע לן", "זה מה שהוא בא ללמד"], ["סלקא דעתך", "היה עולה על דעתך"], ["אלמא", "מכאן שכך הוא"], ["תיובתא", "הפרכה גמורה"], ["לא קשיא", "אין כאן סתירה"], ["פשיטא", "הלוא זה פשוט"], ["במאי עסקינן", "באיזה מקרה מדובר?"], ["מתקיף לה", "מקשה מסברה"], ["מתניתין", "המשנה"], ["איכא דאמרי", "יש אומרים בנוסח אחר"], ["היכי דמי", "איך נראה המקרה?"], ["ש״מ", "מכאן נלמד"]];
const W = "[א-ת׳\"״']{2,8}", SON = `(?: (?:בר|בן|ברבי) ${W})?`;
/** ״רב״ ו״רבי״ דורשים שם אחריהם; רבא ואביי עומדים לבדם */
const NAME = `(?:(?:רב|רבי|רבן) ${W}|ריש לקיש|רבה|רבא|אביי|שמואל|רבינא|עולא|זעירי)${SON}`;
export function dafExam(segs: string[], seed: string): DafExam {
  const r = rng(seed), t = segs.map((s) => softName(stripHtml(s)).replace(/[\u0591-\u05c7]/g, "").replace(/\s+/g, " ").trim()).filter((s) => s.length > 25), out: DafExam = { cloze: [], who: [], order: [], terms: [] };
  for (const s of t) { const m = s.match(new RegExp(`(?:^|[ :.])(?:אמר|א״ר) (${NAME})[ :,]+([^:.?]{18,90})`)); if (m && out.who.length < 5 && !out.who.some((x) => x.a === m[1])) out.who.push({ t: m[2].trim(), a: m[1] }); }
  for (const s of shuffle(t, r)) { if (out.cloze.length >= 6) break; const w = s.split(" "), can = w.map((_, i) => i).filter((i) => i > 2 && i < Math.min(w.length, 22) - 1 && bareWord(w[i]).length > 3 && bareWord(w[i]) === w[i] && !/ה׳|אלה/.test(w[i])); if (!can.length) continue; const i = can[Math.floor(r() * can.length)]; if (out.cloze.some((x) => x.a === w[i])) continue; out.cloze.push({ t: `${w.slice(Math.max(0, i - 8), i).join(" ")} ______ ${w.slice(i + 1, i + 7).join(" ")}`, a: w[i] }); }
  const step = Math.max(1, Math.floor(t.length / 5)), five = t.filter((_, i) => i % step === 0).slice(0, 5).map((s, i) => ({ t: s.split(" ").slice(0, 9).join(" ") + "…", n: i + 1 })); out.order = shuffle(five, r);
  const all = t.join(" "); out.terms = TERMS.filter(([w]) => all.includes(w)).slice(0, 6).map(([w, x]) => ({ w, x }));
  return out;
}
