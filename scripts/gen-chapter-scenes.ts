/** ציור נוף לכל פרק בתנ״ך, לפי סוג המקום שהכתוב מזכיר בו. הרצה: npx tsx --conditions=react-server scripts/gen-chapter-scenes.ts */
import { writeFileSync } from "node:fs";
import { localBook, plainText, TANAKH } from "../src/lib/tanakh-local";
const T: [string, string, string[]][] = [
  ["ים", "ים|הים|בים|אניה|אניות|גלי|גליו|ימים רבים|במצולה|תהום|תהומות|איים", ["rivers-sea", "storm"]],
  ["מדבר", "מדבר|המדבר|במדבר|ישימון|ערבה|ציה|סלע|הסלע|סלעי|מצודתי|מצדות", ["red-cliffs", "tekoa"]],
  ["הר", "הר|ההר|בהר|הרים|ההרים|הרי|גבעה|גבעות|הגבעות|כרמל", ["carmel", "sunrise-scroll", "watchtower"]],
  ["עיר", "חומה|חומת|החומה|העיר|עיר|ערים|ערי|מצור|מבצר|שערי|השער|בשער", ["jericho", "nineveh", "walls"]],
  ["ירושלים", "ירושלם|ציון|לירושלם|בירושלם|מציון", ["jerusalem-day", "walls", "foundations"]],
  ["מקדש", "היכל|ההיכל|היכלך|המזבח|מזבח|מזבחך|אולם|הדביר|חצר|חצרות|עמודים|כהנים|הכהנים", ["heichal", "foundations"]],
  ["שדה", "שדה|השדה|בשדה|קציר|קצר|קמה|חטה|חטים|תבואה|זרע|גרן|בר", ["harvest", "zeraim", "green-valley"]],
  ["כרם", "כרם|כרמים|הכרם|גפן|ענבים|תאנה|יין|תירוש", ["vineyard", "vine-fig"]],
  ["מים", "נחל|הנחל|נחלים|נהר|הנהר|נהרות|מעין|מעינות|באר|הבאר|פלגי|אגם|ירדן|הירדן", ["spring", "brook", "lilies"]],
  ["גשם", "גשם|מטר|עננים|ענן|עב|עבים|ברק|ברקים|רעם", ["first-rain"]],
  ["צאן", "צאן|הצאן|צאנו|צאני|רעה|רעי|רעים|כבשים|עדר|עזים", ["pasture", "tekoa"]],
  ["מחנה", "מחנה|המחנה|אהל|אהלים|האהל|משכן|המשכן|דגל", ["tents"]],
  ["עץ", "עץ|עצי|העצים|זית|ארז|ארזים|יער|היער|תמר|אלון|שקד", ["olive", "almond", "new-branch"]],
  ["לילה", "לילה|הלילה|בלילה|כוכבים|ירח|חשך|לילות|משכבי", ["nightfall", "new-moon"]],
  ["נגינה", "שיר|שירו|כנור|בכנור|נבל|זמרו|הללו|תרועה|שופר|מצלתים|לויים|הלוים", ["levites", "psalms", "harp"]],
];
const count = (w: string[], k: string) => { const s = new Set(k.split("|")); return w.filter((x) => s.has(x)).length; };
const all = TANAKH.flatMap((b) => localBook(b.en)!.map((v, i) => { const w = v.map(plainText).join(" ").replace(/\u05be/g, " ").replace(/[^א-ת ]/g, "").split(/\s+/); return { en: b.en, c: i + 1, n: T.map(([, k]) => count(w, k)), w: w.length }; }));
const df = T.map((_, i) => all.filter((x) => x.n[i]).length), out: Record<string, string[]> = {}, used: Record<string, number> = {};
for (const x of all) {
  const s = x.n.map((n, i) => (n * Math.log(all.length / df[i])) / Math.sqrt(x.w)), best = s.indexOf(Math.max(...s));
  // מקום שנזכר רק ברמז אינו נחשב: שם נשאר הציור של הספר או של הפרשה
  const pic = s[best] > 0.09 ? T[best][2][(used[best] = (used[best] ?? -1) + 1) % T[best][2].length] : "";
  (out[x.en] ??= []).push(pic);
}
// במזמורים שנבחרו ביד (דף נופי תהילים) הציור הוא של הפסוק עצמו
for (const [ps, s] of [[1,"lilies"],[8,"nightfall"],[18,"red-cliffs"],[19,"sunrise-scroll"],[23,"pasture"],[29,"storm"],[42,"spring"],[48,"walls"],[52,"olive"],[63,"p-masei"],[65,"first-rain"],[72,"p-kedoshim"],[80,"vineyard"],[81,"new-moon"],[91,"path"],[98,"rivers-sea"],[104,"brook"],[107,"timbrels"],[114,"p-chukat"],[121,"p-vaetchanan"],[122,"jerusalem-day"],[125,"kabbalat"],[126,"harvest"],[128,"vine-fig"],[133,"carmel"],[137,"babylon"],[147,"asara"],[150,"levites"]] as [number, string][]) out.Psalms[ps - 1] = s;
writeFileSync("src/data/chapter-scenes.json", JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join(",")]))));
const flat = Object.values(out).flat(), by: Record<string, number> = {};
for (const f of flat) by[f] = (by[f] ?? 0) + 1;
console.log(flat.length, by); console.log(out.Psalms.slice(0, 40).map((x, i) => `${i + 1}:${x}`).join(" "));
