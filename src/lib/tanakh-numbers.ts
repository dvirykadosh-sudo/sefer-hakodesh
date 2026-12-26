import { heRefFromUrl } from "./refs";
import { plainText, TANAKH, localBook, verseRef } from "./tanakh-local";

/** מספרים שחוזרים בתנ״ך. ההתאמה לפי הניקוד, כדי ש״שֶׁבַע״ לא יתבלבל עם שבועה */
export const NUMBERS: { n: number; t: string; w: string[]; two?: string[]; d: string }[] = [
  { n: 7, t: "שבע", w: ["שֶׁבַע", "שָׁבַע", "שְׁבַע", "שִׁבְעָה", "שִׁבְעַת"], d: "ימי הבריאה, השבת, השמיטה וימי החג." },
  { n: 10, t: "עשר", w: ["עֶשֶׂר", "עֲשָׂרָה", "עֲשֶׂרֶת"], d: "עשרת הדברים, עשרת בני המן והמעשר." },
  { n: 12, t: "שנים עשר", w: ["שְׁנֵים", "שְׁתֵּים"], two: ["עָשָׂר", "עֶשְׂרֵה"], d: "השבטים, אבני החושן ולחם הפנים." },
  { n: 40, t: "ארבעים", w: ["אַרְבָּעִים"], d: "ימי המבול, ימי משה בהר והשנים במדבר." },
  { n: 50, t: "חמישים", w: ["חֲמִשִּׁים"], d: "ספירת העומר והיובל." },
  { n: 70, t: "שבעים", w: ["שִׁבְעִים"], d: "יורדי מצרים, הזקנים ושנות הגלות." },
];
/** אות וניקודה בסדר קבוע, בלי טעמים ומתג */
const canon = (w: string) => (w.normalize("NFD").match(/[א-ת][\u0591-\u05c7]*/g) ?? []).map((c) => c[0] + [...c.slice(1)].filter((x) => /[\u05b0-\u05bc\u05c1\u05c2]/.test(x)).sort().join(""));
const bare = (l: string[]) => l.map((c, i) => (i ? c : c.replace("\u05bc", ""))).join("");
const fits = (word: string[], forms: string[]) => forms.some((f) => bare(word) === f || (/^[ולבכמה]/.test(word[0] ?? "") && bare(word.slice(1)) === f) || (/^ו[^א-ת]*$/.test(word[0] ?? "") && /^[לבכמה]/.test(word[1] ?? "") && bare(word.slice(2)) === f));
/** שבע שהוא שם: באר שבע, הבאר שבעה, שבע בן בכרי ושבע שבנחלת שמעון */
const NOT_SEVEN = (ref: string, before: string) => /^ב[^א-ת]*א[^א-ת]*ר/.test(before) || ref.startsWith("II_Samuel.20.") || ref === "Genesis.26.33" || ref === "Joshua.19.2";
export interface NumberHits { total: number; books: { en: string; he: string; n: number }[]; verses: { ref: string; he: string; t: string }[] }
const cache = new Map<number, { ref: string; b: string; t: string }[]>();
export function numberHits(n: number, book?: string, max = 60): NumberHits | null {
  const d = NUMBERS.find((x) => x.n === n);
  if (!d) return null;
  let hits = cache.get(n);
  if (!hits) {
    const one = d.w.map((w) => bare(canon(w))), two = d.two?.map((w) => bare(canon(w)));
    hits = TANAKH.flatMap((b) => (localBook(b.en) ?? []).flatMap((c, ci) => c.flatMap((h, vi) => {
      const t = plainText(h), raw = t.replace(/־/g, " ").split(/\s+/), l = raw.map(canon), ref = `${b.en.replace(/ /g, "_")}.${ci + 1}.${vi + 1}`;
      return l.some((w, i) => fits(w, one) && (!two || fits(l[i + 1] ?? [], two)) && !(n === 7 && NOT_SEVEN(ref, (l[i - 1] ?? []).join("")))) ? [{ ref, b: b.en, t }] : [];
    })));
    cache.set(n, hits);
  }
  const books = TANAKH.flatMap((b) => { const k = hits.filter((x) => x.b === b.en).length; return k ? [{ en: b.en, he: heRefFromUrl(`${b.en.replace(/ /g, "_")}.1`).replace(/ [^ ]+$/, ""), n: k }] : []; });
  return { total: hits.length, books, verses: hits.filter((x) => !book || x.b === book).slice(0, max).map((x) => ({ ref: x.ref, he: verseRef(x.ref), t: x.t })) };
}
