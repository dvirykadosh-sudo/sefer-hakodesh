// שומר את 24 ספרי התנ״ך ב-content/tanakh: קובץ לכל ספר, מערך פרקים של פסוקים, כפי ש-Sefaria מגישה כברירת מחדל.
// המהדורה והרישיון נשמרים ב-meta.json. בקשה אחת בכל פעם, עם המתנה. הרצה: node scripts/gen-tanakh.mjs
import { mkdirSync, existsSync, writeFileSync, readFileSync } from "node:fs";
const BOOKS = { Genesis: 50, Exodus: 40, Leviticus: 27, Numbers: 36, Deuteronomy: 34, Joshua: 24, Judges: 21, "I Samuel": 31, "II Samuel": 24, "I Kings": 22, "II Kings": 25, Isaiah: 66, Jeremiah: 52, Ezekiel: 48, Hosea: 14, Joel: 4, Amos: 9, Obadiah: 1, Jonah: 4, Micah: 7, Nahum: 3, Habakkuk: 3, Zephaniah: 3, Haggai: 2, Zechariah: 14, Malachi: 3, Psalms: 150, Proverbs: 31, Job: 42, "Song of Songs": 8, Ruth: 4, Lamentations: 5, Ecclesiastes: 12, Esther: 10, Daniel: 12, Ezra: 10, Nehemiah: 13, "I Chronicles": 29, "II Chronicles": 36 };
const dir = "content/tanakh"; mkdirSync(dir, { recursive: true });
const meta = existsSync(`${dir}/meta.json`) ? JSON.parse(readFileSync(`${dir}/meta.json`, "utf8")) : {};
let total = 0;
for (const [book, n] of Object.entries(BOOKS)) {
  const file = `${dir}/${book.replace(/ /g, "_")}.json`;
  if (!existsSync(file)) {
    const r = await fetch(`https://www.sefaria.org/api/v3/texts/${encodeURIComponent(book)}.1-${n}?version=hebrew`, { signal: AbortSignal.timeout(60000) });
    if (!r.ok) { console.log(book, r.status, "עצירה"); break; }
    const j = await r.json(), v = j.versions?.[0];
    const text = n === 1 && typeof v.text[0] === "string" ? [v.text] : v.text;
    if (text.length !== n || text.some((c) => !c.length || c.some((x) => typeof x !== "string" || !x))) { console.log(book, "חסר טקסט", text.length); break; }
    meta[book] = { v: v.versionTitle, license: v.license, source: v.versionSource };
    writeFileSync(file, JSON.stringify(text)); writeFileSync(`${dir}/meta.json`, JSON.stringify(meta, null, 1));
    await new Promise((s) => setTimeout(s, 4500));
  }
  total += JSON.parse(readFileSync(file, "utf8")).flat().length;
}
console.log("פסוקים:", total, [...new Set(Object.values(meta).map((m) => `${m.v} (${m.license})`))].join(" | "));
