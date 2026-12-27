import "server-only";
import { localBook, plainText } from "./tanakh-local";
import { ALL_TEAMIM, readVerse, type Taam } from "./teamim";
import { bareWord, softName } from "./puzzles";
import { passage } from "./tanakh-sets";
import { heRefFromUrl, toHebrewNumeral } from "./refs";
const BOOKS = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"];
interface Plan { t: string; l?: string; v?: string; x: string; need?: RegExp; ref?: [string, number, number, number] }
const Q = "\u05b8", P = "\u05b7", I = "\u05b4", TS = "\u05b5", SE = "\u05b6", HO = "\u05b9", KU = "\u05bb", SH = "\u05b0";
/** שלושים שיעורי קריאה. בכל שיעור נוספות אותיות או תנועות, והמילים נבחרות מן התורה ומתהילים רק מתוך מה שכבר נלמד */
const PLAN: Plan[] = [
  { t: "אבד: האותיות הראשונות", l: "אבד", v: Q + P, x: "קוראים מימין לשמאל. קו קטן מתחת לאות אומר a: פתח הוא קו, וקמץ הוא קו עם רגל. ב עם נקודה נקראת b, ובלי נקודה v. האות א היא רק הקול של התנועה שלה." },
  { t: "ל, מ", l: "למם", x: "ל נקראת l, ו־מ נקראת m. בסוף מילה כותבים ם סגורה." },
  { t: "ר, ג, ה", l: "רגה", x: "ר נקראת r, ג נקראת g, ו־ה נקראת h. בסוף מילה ה בדרך כלל שותקת." },
  { t: "נ, ח", l: "נןח", x: "נ נקראת n, ובסוף מילה היא נמשכת למטה: ן. ח יוצאת מן הגרון." },
  { t: "חזרה ראשונה", x: "אין היום אותיות חדשות. קוראים כל מילה פעמיים: פעם לאט ופעם ברצף." },
  { t: "חיריק, והאות י", l: "י", v: I, x: "נקודה אחת מתחת לאות נקראת i. כשאחריה באה י, היא רק מאריכה." },
  { t: "ת, ק", l: "תק", x: "ת נקראת t. ק נקראת k." },
  { t: "ש, ע", l: "שע", v: "\u05c1", x: "נקודה מימין לאות ש: sh. ע באה מן הגרון, ורבים קוראים אותה כמו א." },
  { t: "צירי וסגול", v: TS + SE, x: "שתי נקודות זו ליד זו הן צירי, ושלוש נקודות הן סגול. שתיהן נקראות e." },
  { t: "חזרה שנייה", x: "קוראים בקול. אם נתקעים, מחלקים את המילה להברות." },
  { t: "כ, ך", l: "כך", x: "כ עם נקודה נקראת k, ובלי נקודה היא דומה ל־ח. בסוף מילה כותבים ך." },
  { t: "פ, ף", l: "פף", x: "פ עם נקודה נקראת p, ובלי נקודה f. בסוף מילה כותבים ף." },
  { t: "ס, שׂ", l: "ס", v: "\u05c2", x: "ס נקראת s. ש עם נקודה משמאל נקראת גם היא s." },
  { t: "חולם, והאות ו", l: "ו", v: HO, x: "נקודה מעל האות נקראת o. לפעמים היא יושבת על ו: וֹ. האות ו לבדה נקראת v, ויש הקוראים אותה w." },
  { t: "חזרה שלישית", x: "עכשיו אתם מכירים את רוב האותיות. נסו לקרוא שלוש מילים בנשימה אחת." },
  { t: "שורוק וקובוץ", v: KU, x: "ו עם נקודה באמצע, או שלוש נקודות באלכסון, נקראות u.", need: /\u05bb|ו\u05bc/ },
  { t: "ט, צ", l: "טצץ", x: "ט נקראת t. צ נקראת ts, ובסוף מילה כותבים ץ." },
  { t: "ז: כל האותיות", l: "ז", x: "ז נקראת z. עם האות הזאת למדתם את כל האלף־בית." },
  { t: "שווא באמצע המילה", v: SH, x: "שתי נקודות זו מעל זו הן שווא. באמצע מילה הוא לרוב סוגר הברה, ולא שומעים אותו.", need: /^[^\u05b0]{3,}\u05b0/ },
  { t: "חזרה רביעית", x: "מילים ארוכות יותר. מחפשים את ההברות, ואז מחברים." },
  { t: "שווא בתחילת המילה", x: "בתחילת מילה שומעים את השווא כתנועה קצרה, בין e לשתיקה.", need: /^[א-ת][\u05bc\u05c1\u05c2]*\u05b0/ },
  { t: "חטפים", v: "\u05b1\u05b2\u05b3", x: "שווא שצמוד לתנועה נקרא חטף. קוראים את התנועה, אבל קצר.", need: /[\u05b1-\u05b3]/ },
  { t: "דגש חזק", x: "נקודה בתוך אות באמצע מילה, אחרי תנועה, מכפילה את האות: מדגישים אותה מעט.", need: /[\u05b4\u05b7][למנסקשתיט][\u05c1]?\u05bc/ },
  { t: "פתח בסוף המילה", x: "פתח מתחת ל־ח או ל־ע בסוף מילה נקרא לפני האות: רוּחַ נשמעת ru-ach.", need: /[חע]\u05b7$/ },
  { t: "חזרה חמישית", x: "עכשיו כל התנועות. קוראים את הרשימה ומסמנים לעצמכם מה קשה." },
  { t: "קמץ קטן", v: "\u05c7", x: "לפעמים קמץ נקרא o. בטקסטים של האתר הוא מסומן בצורה מעט שונה, עם רגל ארוכה.", need: /\u05c7/ },
  { t: "איך קוראים את שם ה׳", x: "את שם ה׳ אין קוראים ככתבו. בתפילה ובקריאה בתורה אומרים את שם האדנות, ובלימוד ובדיבור נוהגים רבים לומר: השם. באתר כתוב בדרך כלל ה׳. ספר שיש בו שם ה׳ מניחים בכבוד." },
  { t: "מקף, פסיק ונקודתיים", x: "מקף מחבר שתי מילים, וקוראים אותן יחד. שתי נקודות בסוף הפסוק (׃) הן סוף פסוק: עוצרים. הסימנים הקטנים מעל המילים ומתחתיהן הם טעמי המקרא.", ref: ["Genesis", 1, 1, 3] },
  { t: "מזמור שלם", x: "המזמור הקצר בתהילים. קוראים פעם אחת לאט, ופעם שנייה ברצף.", ref: ["Psalms", 117, 1, 2] },
  { t: "שמע ישראל", x: "הגעתם. אלה הפסוקים שאומרים בכל יום.", ref: ["Deuteronomy", 6, 4, 9] },
];
export interface ReadLesson { n: number; t: string; x: string; fresh: string[]; syl: string[]; words: string[]; verses: { t: string; he: string }[] }
let words: [string, number][] | null = null;
function pool(): [string, number][] {
  if (!words) {
    const c = new Map<string, number>();
    for (const b of [...BOOKS, "Psalms"]) for (const ch of localBook(b) ?? []) for (const v of ch) for (const raw of plainText(v).split(/[\s־]+/)) {
      const w = raw.replace(/[^\u05b0-\u05bc\u05c1\u05c2\u05c7א-ת]/g, ""), k = bareWord(w);
      if (k.length < 2 || k.length > 6 || /יהוה|אדני|אלה|שדי|^[ולבכמהש]*אל$|זנ|ערו|שכב|ירושלם/.test(k) || !/[\u05b1-\u05bb\u05c7]/.test(w)) continue;
      c.set(w, (c.get(w) ?? 0) + 1);
    }
    words = [...c].filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }
  return words;
}
let lessons: ReadLesson[] | null = null;
export function readingCourse(): ReadLesson[] {
  if (lessons) return lessons;
  let L = "", V = "\u05bc"; const used = new Set<string>();
  lessons = PLAN.map((p, i) => {
    L += p.l ?? ""; V += p.v ?? "";
    const ok = pool().filter(([w]) => [...w].every((c) => L.includes(c) || V.includes(c)) && (!/ש/.test(w) || !/ש(?![\u05b0-\u05bc\u05c7]*[\u05c1\u05c2])/.test(w)) && (V.includes(KU) || !/ו\u05bc(?![\u05b0-\u05bb\u05c7])/.test(w)));
    const isNew = (w: string) => (p.need ? p.need.test(w) : !p.l && !p.v ? true : [...w].some((c) => (p.l ?? "").includes(c) || (p.v ?? "").includes(c)));
    const min = Math.min(4, 2 + Math.floor(i / 8)), got = p.ref || i === 26 ? [] : ok.filter(([w]) => isNew(w) && !used.has(w) && bareWord(w).length >= min).slice(0, 18).map((x) => x[0]);
    got.forEach((w) => used.add(w));
    const vow = [...V].filter((v) => !/[\u05bc\u05c1\u05c2\u05c7\u05b0-\u05b3]/.test(v)), let1 = [...(p.l ?? (p.v ? "בלמר" : ""))].filter((c) => !"םןךףץ".includes(c));
    const syl = i > 21 ? [] : let1.flatMap((c) => (p.l ? vow : [...(p.v ?? "")].filter((v) => vow.includes(v))).map((v) => c + (c === "ש" ? "\u05c1" : "") + v));
    const names: Record<string, string> = { [P]: "פתח", [Q]: "קמץ", [I]: "חיריק", [TS]: "צירי", [SE]: "סגול", [HO]: "חולם", [KU]: "קובוץ", [SH]: "שווא", "\u05b1": "חטף סגול", "\u05b2": "חטף פתח", "\u05b3": "חטף קמץ", "\u05c7": "קמץ קטן" };
    const vs = p.ref ? passage(...p.ref) : null;
    return { n: i + 1, t: p.t, x: p.x, fresh: [...(p.l ?? ""), ...[...(p.v ?? "")].flatMap((v) => (names[v] ? [names[v]] : []))], syl, words: got, verses: (vs?.verses ?? []).map((v) => ({ t: softName(v.t.replace(/[\u0591-\u05af\u05bd\u05c0]/g, "")), he: vs!.he })) };
  });
  return lessons;
}
const T: { t: string; c: string[]; x: string }[] = [
  { t: "הסיום: סוף פסוק, טרחא ומאריך", c: ["05C3", "0596", "05A5"], x: "כל פסוק נסגר כמעט תמיד באותה דרך: מאריך וטרחא, ואז סוף פסוק. מי שיודע את שלושתם יודע לסיים כל פסוק." },
  { t: "אתנח ושופר הולך", c: ["0591", "05A3"], x: "האתנח הוא התחנה הגדולה באמצע הפסוק. שופר הולך מוביל אל התחנה הבאה, ואין עוצרים בו." },
  { t: "זקף קטון", c: ["0594"], x: "הטעם שמחלק כל חצי פסוק. מכאן אפשר כבר לקרוא פסוקים רבים." },
  { t: "קדמא ושופר מהופך", c: ["0599", "05A4"], x: "שניהם באים בדרך אל הזקף: שופר מהופך, קדמא, זקף קטון." },
  { t: "תביר ודרגא", c: ["059B", "05A7"], x: "התביר בא לפני הטרחא, והדרגא מובילה אליו." },
  { t: "רביע", c: ["0597"], x: "נקודה מעל המילה, ותחנה של ממש." },
  { t: "אזלא וגריש", c: ["05A8", "059C"], x: "לרוב הם באים כזוג: אזלא מובילה, וגריש סוגר." },
  { t: "שני גרישין וזקף גדול", c: ["059E", "0595"], x: "שניהם יושבים לרוב על מילה שעומדת לבדה." },
  { t: "יתיב", c: ["059A"], x: "נראה כמו שופר מהופך, אבל כתוב לפני האות הראשונה, ועוצרים בו." },
  { t: "זרקא וסגולתא", c: ["05AE", "0592"], x: "זוג קבוע: הזרקא באה לפני הסגולתא." },
  { t: "תלשא", c: ["05A0", "05A9"], x: "שתי צורות. אחת כתובה בתחילת המילה ומפסיקה, והשנייה בסופה ומחברת." },
  { t: "פזר", c: ["05A1"], x: "נעימה ארוכה. הוא בא בפסוקים ארוכים." },
  { t: "הטעמים הנדירים", c: ["0593", "05A6", "059F", "05AA"], x: "שלשלת ארבע פעמים בתורה, תרי טעמי חמש פעמים, וקרני פרה וירח בן יומו פעם אחת, באותו פסוק." },
];
export interface TaamLesson { n: number; t: string; x: string; taam: Taam[]; verses: { he: string; href: string; w: { w: string; a: string; fresh: boolean; stop: boolean }[] }[] }
let tl: TaamLesson[] | null = null;
export function teamimCourse(): TaamLesson[] {
  if (tl) return tl;
  const by = new Map(ALL_TEAMIM.map((t) => [t.c, t])), all = BOOKS.flatMap((b) => (localBook(b) ?? []).flatMap((ch, c) => ch.map((v, i) => ({ b, c: c + 1, v: i + 1, t: plainText(v).replace(/־/g, "־ ").replace(/\u05c0/g, "") })))).filter((x) => !(x.b === "Exodus" && x.c === 20) && !(x.b === "Deuteronomy" && x.c === 5) && !(x.b === "Genesis" && x.c === 35)).map((x) => ({ ...x, set: new Set([...x.t].map((ch) => ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")).filter((h) => h >= "0591" && h <= "05AF" && h !== "05AF")), len: x.t.split(/\s+/).length }));
  const known = new Set<string>(["05C3"]), used = new Set<string>();
  tl = T.map((p, i) => {
    p.c.forEach((c) => known.add(c));
    const rare = i === T.length - 1, fresh = p.c.filter((c) => c !== "05C3");
    const score = (x: (typeof all)[number]) => fresh.filter((c) => x.set.has(c)).length;
    const pick = all.filter((x) => !used.has(`${x.b}${x.c}.${x.v}`) && score(x) > 0 && (rare || [...x.set].every((c) => known.has(c))) && x.len >= (i < 2 ? 2 : 5)).sort((a, b) => score(b) - score(a) || Math.abs(a.len - 9) - Math.abs(b.len - 9)).slice(0, rare ? 4 : 3);
    const show = rare ? fresh.flatMap((c) => { const x = all.find((y) => y.set.has(c)); return x ? [x] : []; }).filter((x, k, l) => l.indexOf(x) === k) : pick;
    show.forEach((x) => used.add(`${x.b}${x.c}.${x.v}`));
    return { n: i + 1, t: p.t, x: p.x, taam: p.c.map((c) => by.get(c)!), verses: show.map((x) => ({ he: `${heRefFromUrl(`${x.b}.${x.c}`)}, ${toHebrewNumeral(x.v)}`, href: `/study/${x.b}.${x.c}.${x.v}`, w: readVerse(softName(x.t)).map((r) => ({ w: r.w, a: (r.t?.s ?? "").replace("קדמא או תרי קדמין", "קדמא"), fresh: !!r.t && p.c.includes(r.t.c), stop: r.t?.k === "מפסיק" })) })) };
  });
  return tl;
}
