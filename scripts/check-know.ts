/** בדיקת מאגר הידע: לכל ערך יש מקור שקיים באתר, והמילה שעליה הוא נשען באמת כתובה בו */
import { HUNDRED } from "../src/data/hundred";
import { INTROS } from "../src/data/commentator-intros";
import { parseUrlRef } from "../src/lib/refs";
import { comment, cutFrom, mishnahSource, sageQuotes, sets } from "../src/lib/know-sets";
import { kitText } from "../src/lib/kit-text";
import { readingCourse, teamimCourse } from "../src/lib/reading-course";
import LIST from "../src/data/sages-list.json";
import { allKnow, knowSource, matchKnow, nicknames, whoIsNick } from "../src/lib/know";
const bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, (c) => (c === "\u05be" ? " " : "")).replace(/<[^>]*>/g, " ").replace(/['"׳״]/g, "").replace(/\s+/g, " ");
let bad = 0;
const seen = new Set<string>();
const want = HUNDRED.flatMap(([, l]) => l);
if (want.length !== 100) { bad++; console.log("✗ מאה שאלות:", want.length); }
for (const q of want) { const k = matchKnow(q), n = whoIsNick(q); if ((!k && !n) || (/^(למה|מתי|עד)/.test(q) && k?.t !== q)) { bad++; console.log("✗ אין תשובה:", q); } else if (process.argv.includes("--show")) console.log(q, "→", n?.n ?? k?.t); }
for (const [, he, , , s] of INTROS) if (!parseUrlRef(s)?.book) { bad++; console.log("✗ מבוא:", he, s); }
for (const k of [...allKnow(), ...nicknames().map((n) => ({ c: "name", t: n.n, ref: n.ref, kw: n.kw }))]) {
  const key = `${k.c}|${k.t}`;
  if (seen.has(key)) { bad++; console.log("✗ כפול:", key); }
  seen.add(key);
  if (!k.ref) continue;
  const s = knowSource(k.ref);
  if (!s) { bad++; console.log("✗ אין מקור:", k.t, k.ref); continue; }
  const text = bare(s.v.map((v) => v.t).join(" "));
  if (k.kw && !text.includes(bare(k.kw))) { bad++; console.log(`✗ ${k.t} (${k.ref}) לא נמצא "${k.kw}":`, text.slice(0, 170)); }
}
// רשימות עיוניות: שורה עם מספר השדות הנכון, מקור שקיים, והמילה באמת כתובה בו
const FIELDS: Record<string, number> = { machloket: 4, "rashi-ramban": 5, psak: 6, "sages-lands": 6, poskim: 6, abbr: 2, synonyms: 5, skywords: 4, greek: 4, amoraim: 5, quotes: 3, "hundred-halachot": 4, "talmud-topics": 4, "first-tractate": 4, "midda-steps": 3, "daily-sayings": 3, yerushalmi: 5, depth: 3, dubno: 4 };
const no = (...x: unknown[]) => { bad++; console.log("✗", ...x); };
const flatText = (s: { v: { t: string }[] } | null) => bare(s?.v.map((v) => v.t).join(" ") ?? "");
let rowsN = 0;
for (const [n, w] of Object.entries(FIELDS)) { const seen2 = new Set<string>(); for (const { f } of sets(n)) { rowsN++; if (f.length !== w) no(n, "שדות:", f.join("|").slice(0, 80)); const k = n === "synonyms" ? f[0] + f[1] : n === "rashi-ramban" || n === "machloket" ? f[0] + f[1] + f[2] : f[0]; if (!["midda-steps", "daily-sayings", "depth"].includes(n) && seen2.has(k)) no(n, "כפול:", k); seen2.add(k); } }
for (const { f } of sets("machloket")) { const t = flatText(mishnahSource(f[0])); for (const s of [f[2], f[3]]) if (!t.includes(bare(s.split("~")[0]))) no("machloket", f[0], s); }
for (const { f } of sets("rashi-ramban")) if (!kitText(f[1]) || !comment("Rashi", f[1]) || !comment("Ramban", f[1])) no("rashi-ramban", f[1]);
for (const { f } of sets("psak")) if (!kitText(f[1]) || !mishnahSource(f[2]) || !parseUrlRef(f[3].split("~")[0])) no("psak", f[0]);
for (const { f } of sets("synonyms")) for (const w of f[4].split(",")) if (!flatText(kitText(f[3])).includes(w)) no("synonyms", f[0], w);
for (const { f } of sets("skywords")) if (!flatText(kitText(f[2])).replace(/ /g, "").includes(f[3].replace(/ /g, ""))) no("skywords", f[0]);
for (const { f } of sets("greek")) if (!flatText(mishnahSource(f[3])).includes(f[0])) no("greek", f[0]);
for (const { f } of sets("hundred-halachot")) if (!knowSource(f[2])) no("hundred-halachot", f[0]);
for (const { f } of sets("daily-sayings")) if (/^A\d/.test(f[0]) && !cutFrom(kitText(`Pirkei_Avot.${f[0].slice(1)}`)?.v[0].t ?? "", f[1])) no("daily-sayings", f[0], f[1]);
if (sets("daily-sayings").length !== 365) no("daily-sayings: צריך 365", sets("daily-sayings").length);
for (const { f } of [...sets("talmud-topics").map((x) => ({ f: [x.f[2]] })), ...sets("yerushalmi").flatMap((x) => [{ f: [x.f[1]] }, { f: [`Jerusalem_Talmud_${x.f[2]}`] }]), ...sets("depth").filter((x) => !x.f[0].startsWith("@"))]) if (!parseUrlRef(f[0])?.book && !kitText(f[0]) && !/^Ramban_on_/.test(f[0])) no("מקור", f[0]);
for (const { f } of sets("dubno")) if (!kitText(f[3])) no("dubno", f[0]);
const known = new Set([...(LIST as string[][]).map((r) => r[0]), ...sets("amoraim").map((x) => x.f[0])]);
for (const n of sageQuotes().keys()) if (!known.has(n)) no("quotes: חכם שאינו ברשימה", n);
for (const l of readingCourse()) if (!l.words.length && !l.verses.length && l.n !== 27) no("שיעור קריאה ריק", l.n);
for (const l of teamimCourse()) if (!l.verses.length) no("שיעור טעמים בלי פסוק", l.n);
console.log(`רשימות עיוניות: ${rowsN} שורות`);
console.log(bad ? `${bad} בעיות` : `✓ ${seen.size} ערכים, לכל אחד מקור שנבדק`);
process.exit(bad ? 1 : 0);
