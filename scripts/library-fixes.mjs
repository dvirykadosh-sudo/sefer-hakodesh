// תיקוני מבנה לטקסט הספרים: שאריות עריכה שנשארו בקובצי המקור. אין כאן שינוי ניסוח.
// נקרא מ-build-library.mjs. הרצה עצמאית על הספרייה הקיימת: node scripts/library-fixes.mjs, ואחריה build-sifrei-verses ו-build-sifrei-index
import fs from "node:fs";
import { tidy } from "./library-tidy.mjs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

const AMOS = "נביא מן הנוקדים — טבע הנבואה וסוד לשונו של עמוס";
const LABEL = /^\s*ה?מסר\s*:?\s*$/, HEAD_MSG = /^\s*ה?מסר\s*:\s*(\S[\s\S]*)$/;
const clean = (s) => s.replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "").replace(/[「『] ?/g, "״").replace(/[」』]/g, "״").replace(/([א-ת])''([א-ת])/g, "$1״$2").replace(/״״([^״]+)״״/g, "״$1״").replace(/ {2,}/g, " ");

/** מאמרים שנכתבו לאתר ואינם בקובצי הספר: library-extra.txt. נכנסים לפני הסיכום של הפרק */
const EXTRA = {};
for (const part of fs.readFileSync(new URL("./library-extra.txt", import.meta.url), "utf8").replace(/\r/g, "").split(/^@ /m).slice(1)) {
  const [head, ...lines] = part.split("\n").filter((l) => l.trim());
  EXTRA[head.trim()] = lines.map((l) => l.startsWith("## ") ? { t: "h2", x: l.slice(3), essay: true } : l.startsWith("### ") ? { t: "h3", x: l.slice(4) } : l.startsWith("> ") ? { t: "msg", x: l.slice(2) } : { t: "p", x: l });
}

/**
 * איחוד מאמרים דומים וקיצור חזרות: library-merge.json.
 * merge: כשהמאמר הראשי נמצא בפרק בנוסחו הישן, תוכנו מוחלף במאמר המאוחד, והמאמרים שנבלעו בו יורדים.
 * edit: לפי כותרת המאמר. מפתח = חתימת הפסקה, והערך הוא הנוסח החדש (ריק = הפסקה יורדת). מפתח שנבנה מ"פסקה|n": משפט n יורד.
 * החתימות הן של הנוסח הישן, ולכן הרצה חוזרת אינה משנה דבר.
 */
const MERGE = JSON.parse(fs.readFileSync(new URL("./library-merge.json", import.meta.url), "utf8"));
/**
 * ליטוש המאמרים המאוחדים אחרי קריאה מול המקור: { ספר: { חתימת הפסקה: נוסח חדש } } (ריק = הפסקה יורדת).
 * חל אחרי האיחודים, ורק על גוף המאמר. הכותרות הן הכתובת של המאמר, ומשתנות רק דרך TITLES.
 */
const POLISH = JSON.parse(fs.readFileSync(new URL("./library-polish.json", import.meta.url), "utf8"));
/** כותרת מאמר שהוחלפה אחרי הקריאה, כשהתוכן שתחתיה נכתב מחדש */
const TITLES = { jr: {
  "מה מצאו אבותיכם בעוול ויטמאו את ארצי": "מה מצאו אבותיכם בי עוול",
}, is: {
  "ואת מי דאגת — הזונה שאינה יראה": "ואת מי דאגת — למי נתנו את הפחד",
  "אני אגיד צדקתך — הצדקה שלא תועיל": "אני אגיד צדקתך — העצה שאינה נשמעת",
  "ישא רוח יקח הבל — ואין שלום לרשעים": "שלום לרחוק ולקרוב — ואין שלום לרשעים",
} };
/** מערכים ארוכים שעברו ביקורת: { ספר: { חתימת המאמר: הבלוקים החדשים, או [] כשנבלע במערך } } */
const LONG = JSON.parse(fs.readFileSync(new URL("./library-long.json", import.meta.url), "utf8"));
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 10);
const sentences = (s) => s.split(/(?<=[.!?:])\s+(?=\S)/);

function mergeEssays(code, blocks, list = MERGE.merge) {
  const parts = [];
  for (const b of blocks) if (b.t === "h2" || !parts.length) parts.push([b]); else parts.at(-1).push(b);
  const sigs = parts.map(([h, ...body]) => hash([h, ...body.filter((b) => b.t !== "msg"), ...body.filter((b) => b.t === "msg")].map((b) => b.x).join("\n")));
  const drop = new Set();
  for (const m of list[code] ?? []) {
    const at = sigs.indexOf(m.base);
    if (at < 0) continue;
    parts[at] = [parts[at][0], ...m.blocks.map((b) => ({ ...b }))];
    for (const s of m.drop) { const d = sigs.indexOf(s); if (d >= 0 && d !== at) drop.add(d); else if (hash([parts[at][0].x, ...m.blocks.map((b) => b.x)].join("\n")) !== m.base) console.warn("לא נמצא מאמר לאיחוד:", code, parts[at][0].x); }
  }
  return parts.filter((_, i) => !drop.has(i)).flatMap((p) => {
    const e = p[0].essay && MERGE.edit[code]?.[p[0].x];
    if (!e) return p;
    let changed = false;
    const body = [];
    for (const b of p.slice(1)) {
      const k = hash(b.x);
      if (k in e) { changed = true; if (e[k]) body.push({ ...b, x: e[k] }); continue; }
      const all = sentences(b.x), left = all.filter((_, n) => !(hash(`${b.x}|${n}`) in e));
      if (left.length === all.length) { body.push(b); continue; }
      changed = true;
      if (left.length) body.push({ ...b, x: left.join(" ") });
    }
    // כותרת משנה שכל מה שתחתיה ירד
    return changed ? [p[0], ...body.filter((b, i) => b.t !== "h3" || body[i + 1]?.t === "p")] : p;
  });
}

export function fixBlocks(code, ch, blocks) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = { ...blocks[i], x: clean(blocks[i].x) };
    // תחילתו של מאמר מספר עמוס שהועתקה גם לפרשת במדבר. המאמר השלם נמצא בעמוס א׳
    if (code === "nu" && b.x === AMOS) { while (blocks[i + 1] && blocks[i + 1].t !== "h2") i++; continue; }
    if (b.x === "<כותרת קצרה>") b.x = AMOS;
    // כותרת שנקטעה באמצע מילה ואין תחתיה מאמר
    if (code === "mb" && b.x.endsWith("קריאת אותות והבח") && blocks[i + 1]?.t === "h2") continue;
    if (b.t === "h3" && LABEL.test(b.x) && ["p", "msg"].includes(blocks[i + 1]?.t)) { out.push({ t: "msg", x: clean(blocks[++i].x) }); continue; }
    const m = b.t === "h3" && HEAD_MSG.exec(b.x);
    if (m) { out.push({ t: "msg", x: m[1] }); continue; }
    const cut = b.t === "p" ? b.x.split(/\s*>\s*המסר:\s*/) : [];
    if (cut.length === 2) { out.push({ t: "p", x: cut[0] }, { t: "msg", x: cut[1] }); continue; }
    // כמה כותרות משנה ברצף, לפני הפסקאות של כולן: שורה אחת
    const last = out.at(-1);
    if (b.t === "h3" && last?.t === "h3") { last.x += ` · ${b.x}`; continue; }
    out.push(b);
  }
  const more = EXTRA[`${code} ${ch}`];
  if (more && !out.some((b) => b.x === more[0].x)) { const at = out.findIndex((b) => b.t === "h2" && b.x === "סיכום"); out.splice(at < 0 ? out.length : at, 0, ...more); }
  // הסבב השני מאחד מאמרונים שכותרתם חוזרת על מאמר מלא, על הנוסח שאחרי הסבב הראשון
  const merged = mergeEssays(code, mergeEssays(code, out), MERGE.merge2);
  const p = POLISH[code] ?? {};
  return longLessons(code, merged.flatMap((b) => {
    let x = b.t === "h2" ? undefined : p[hash(b.x)];
    // תיקון על תיקון: ממשיכים עד הנוסח האחרון
    for (let n = 0, nx; x && n < 5 && (nx = p[hash(x)]) !== undefined; n++) x = nx;
    if (x === "") return [];
    const y = b.t === "h2" ? TITLES[code]?.[b.x] ?? b.x : tidy(x ?? b.x);
    return [y === b.x ? b : { ...b, x: y }];
  }));
}

function longLessons(code, blocks) {
  const list = LONG[code];
  if (!list) return blocks;
  const parts = [];
  for (const b of blocks) if (b.t === "h2" || !parts.length) parts.push([b]); else parts.at(-1).push(b);
  return parts.flatMap(([h, ...body]) => list[hash([h, ...body.filter((b) => b.t !== "msg"), ...body.filter((b) => b.t === "msg")].map((b) => b.x).join("\n"))] ?? [h, ...body]);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dir = "content/library/";
  for (const f of fs.readdirSync(dir).filter((x) => /^[a-z]{2}\.json$/.test(x))) {
    const b = JSON.parse(fs.readFileSync(dir + f, "utf8")), was = JSON.stringify(b);
    let n = 0;
    for (const u of [...b.chapters, ...b.parashot.flatMap((p) => p.items)]) { const k = JSON.stringify(u.blocks); u.blocks = fixBlocks(b.code, u.ch, u.blocks); if (JSON.stringify(u.blocks) !== k) n++; }
    if (JSON.stringify(b) !== was) { fs.writeFileSync(dir + f, JSON.stringify(b)); console.log(b.code, n, "פרקים תוקנו"); }
  }
}
