/** מאגר השאלות בתנ״ך: כל שאלה וכל תשובה נחתכות מהפסוק עצמו.  npx tsx scripts/gen-bank.ts */
import fs from "node:fs";
import { characters, person, whoSaid } from "../src/lib/people";
import { nameFits } from "../src/data/tanakh-names";
import { localBook, plainText, TANAKH } from "../src/lib/tanakh-local";
interface Q { c: number; v: number; q: string; a: string; l: 1 | 2 | 3 }
const God = (s: string) => s.replace(/[\u0591-\u05af\u05bd\u05c3\u034f]/g, "").split(/([\s־]+)/).map((w) => (/^[^א-ת]*([ובלכמשה]?)[^א-ת]*יהוה/.test(w.replace(/[\u0591-\u05c7]/g, "")) ? w.replace(/[\u0591-\u05c7]/g, "").replace("יהוה", "ה׳") : w)).join("").trim(), bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, "").replace(/[^א-ת]/g, "");
/** פסוקים שאינם מתאימים לכיתה */
const ROUGH = /זונה|זנונ|ותזנ|ערות|וישכב|בתול|נבלה|פילגש/;
const out: Record<string, Q[]> = {}, KNOWN = new Set("אברהם יצחק יעקב יוסף משה אהרן דוד שלמה שאול שמואל יהושע".split(" "));
for (const b of TANAKH) {
  const list: Q[] = [], book = localBook(b.en)!, seen = new Set<string>();
  // מי אמר למי: הציטוט הוא המשך הפסוק אחרי שם השומע
  const God10 = { n: 0 };
  for (const s of whoSaid().filter((x) => x.ref.startsWith(`${b.en.replace(/ /g, "_")}.`))) {
    const [c, v] = s.ref.split(".").slice(-2).map(Number), w = s.t.replace(/־/g, " ").split(/\s+/), k = w.findIndex((x, i) => i > 1 && (person(x) === s.to || (s.to === "ה׳" && /יהוה|אלהים/.test(bare(x)))));
    let t = w.slice(k + 1); while (t.length && /^(לאמר|בן|המלך|מלך|הכהן|הנביא|אלהיו|אלהי|אביו|אביהם|אחיו|אחיהם|בנו|בנה|אשתו|אמו|ישראל|יהודה)$/.test(bare(t[0]))) t = t.slice(1);
    if (k < 0 || t.length < 3 || /^ו?(את|אל)$/.test(bare(t[0])) || ROUGH.test(bare(s.t)) || /[א-ת]/.test(t[0]) === false) continue;
    const cut = t.slice(0, 9).join(" ").replace(/[:,;.]+$/, ""), key = `${c}:${v}`;
    if (seen.has(key) || (s.from === "ה׳" && God10.n++ > 5) || bare(cut).includes(bare(s.from))) continue;
    seen.add(key); list.push({ c, v, q: `מי אמר ${s.to === "ה׳" ? "לה׳" : `אל ${s.to}`}: ״${God(cut)}״?`, a: s.from, l: 2 });
  }
  // שם שחסר בפסוק
  book.forEach((ch, ci) => { let n = 0; ch.forEach((h, vi) => {
    if (n >= (book.length > 60 ? 1 : 4) || seen.has(`${ci + 1}:${vi + 1}`)) return;
    const w = plainText(h).split(/\s+/); if (ROUGH.test(bare(h)) || w.length < 6 || w.length > 13) return;
    if (/אנוש/.test(bare(h)) && !/Genesis|I Chronicles/.test(b.en)) return;
    const hit = w.map((x, i) => [i, x.replace(/־.*/, ""), person(x.replace(/־.*/, ""))] as const).filter(([, x, p]) => p && bare(x) === p && nameFits(p, x));
    if (hit.length !== 1) return; const [i, x, p] = hit[0]; if (w.some((y, j) => j !== i && bare(y).includes(p!))) return;
    const t = w.map((y, j) => (j === i ? y.replace(x, "_____") : y)).join(" "); if (!/_____/.test(t)) return;
    n++; seen.add(`${ci + 1}:${vi + 1}`); list.push({ c: ci + 1, v: vi + 1, q: `איזה שם חסר: ״${God(t)}״`, a: p!, l: KNOWN.has(p!) ? 1 : 3 });
  }); });
  const has = characters(b.en), good = list.filter((x) => x.a === "ה׳" || has.some((c) => c.name === x.a && c.ch[x.c - 1] > 0));
  if (good.length) out[b.en] = good.sort((a, z) => a.c - z.c || a.v - z.v);
}
fs.writeFileSync("content/learn/bank.json", JSON.stringify(out));
const all = Object.values(out).flat(); console.log("שאלות", all.length, [1, 2, 3].map((l) => all.filter((x) => x.l === l).length));
if (process.argv[2]) for (let i = 0; i < 45; i++) { const [k, l] = Object.entries(out)[(i * 7) % Object.keys(out).length], x = l[(i * 13) % l.length]; console.log(k, x.c, x.v, x.q, "=>", x.a); }
