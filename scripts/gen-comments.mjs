// שומר מקומית את טקסטי המפרשים המרכזיים שרישיונם פתוח, כדי שמסך הלימוד ייפתח מהר: content/comments/*.bin + index.json.
// כל קובץ הוא חיבור אחד: פרקים דחוסים (brotli) זה אחר זה, והמיקומים ב-index.json.  הרצה: node scripts/gen-comments.mjs [תיקיית ביניים]
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const RAW = process.argv[2] ?? ".next/comments-raw";
const OUT = "content/comments";
const OPEN = /^(Public Domain|CC0|CC-BY|CC-BY-SA)$/;
fs.mkdirSync(RAW, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const src = fs.readFileSync("src/lib/commentators.ts", "utf8");
const primary = [...src.match(/const PRIMARY = new Set\(\[([\s\S]*?)\]\)/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const get = async (url) => {
  for (let i = 0; i < 10; i++) {
    const r = await fetch(`https://www.sefaria.org${url}`).catch(() => null);
    const t = (await r?.text().catch(() => "")) ?? "";
    if (r?.ok && /^[[{]/.test(t)) return JSON.parse(t);
    if (r && [400, 404].includes(r.status)) return null;
    await new Promise((x) => setTimeout(x, (Number(r?.headers.get("retry-after")) || 4) * 1000));
  }
  return null;
};
const saved = async (name, make) => {
  const f = path.join(RAW, `${name}.json`);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  const v = process.argv.includes("--cached") ? null : await make();
  if (v) fs.writeFileSync(f, JSON.stringify(v));
  return v;
};
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const titles = await saved("_titles", async () => {
  const out = [];
  const walk = (n) => (Array.isArray(n) ? n.forEach(walk) : n.contents ? walk(n.contents) : n.title && out.push(n.title));
  walk(await get("/api/index"));
  return out;
});
// פירושים לתורה שהמבנה שלהם מחולק לחומשים בתוך חיבור אחד
const TORAH = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"];
const extra = ["Chizkuni", "Bartenura on Torah", "Siftei Kohen on Torah", "Targum Jerusalem", "Rabbeinu Bahya", "Tur HaAroch", "Daat Zkenim", "Haamek Davar"].flatMap((t) => TORAH.map((b) => `${t}${/^(Tur|Daat|Haamek)/.test(t) ? " on" : ","} ${b}`)).concat("Ibn Ezra HaKatzar on Exodus");
const want = titles.filter((t) => primary.some((p) => t.startsWith(`${p} on `) || (/Targum|Onkelos/.test(p) && t.startsWith(`${p} `)))).concat(extra);
console.log("חיבורים:", want.length);

const index = {};
// חיבור שכבר נדחס ולא השתנה אינו נדחס שוב
const before = fs.existsSync(path.join(OUT, "index.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "index.json"), "utf8")) : {};
const time = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);
const skipped = {};
let at = 0, bytes = 0;
await Promise.all([0, 1].map(async () => {
  while (at < want.length) {
    const title = want[at++];
    const v = await saved(slug(title), async () => {
      const r = await get(`/api/v3/texts/${encodeURIComponent(title)}?version=hebrew`);
      const x = r?.versions?.[0];
      return x ? { version: x.versionTitle, license: x.license, source: x.versionSource, talmud: r.addressTypes?.[0] === "Talmud", depth: r.textDepth, text: OPEN.test(x.license) ? x.text : null } : { license: "none", text: null };
    });
    if (!v?.text || !Array.isArray(v.text)) { skipped[title] = v?.license ?? "כשל"; continue; }
    const bin = path.join(OUT, `${slug(title)}.bin`);
    if (before[title] && time(bin) > time(path.join(RAW, `${slug(title)}.json`)) && fs.statSync(bin).size === before[title].o.at(-1)) { index[title] = before[title]; bytes += before[title].o.at(-1); continue; }
    const offs = [0];
    const buf = [];
    for (const ch of v.text) {
      const b = Array.isArray(ch) && ch.flat(9).some((s) => typeof s === "string" && s.trim()) ? zlib.brotliCompressSync(JSON.stringify(ch), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }) : Buffer.alloc(0);
      buf.push(b);
      offs.push(offs.at(-1) + b.length);
    }
    fs.writeFileSync(bin, Buffer.concat(buf));
    bytes += offs.at(-1);
    index[title] = { f: slug(title), t: v.talmud ? 1 : 0, v: v.version, l: v.license, o: offs };
  }
}));
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(Object.fromEntries(Object.entries(index).sort(([a], [b]) => (a < b ? -1 : 1)))) + "\n");
console.log("נשמרו", Object.keys(index).length, "חיבורים,", (bytes / 1e6).toFixed(1), "MB. דולגו", Object.keys(skipped).length);
const by = {};
for (const [t, l] of Object.entries(skipped)) (by[l] ??= []).push(t);
for (const [l, t] of Object.entries(by)) console.log(l, t.length, t.slice(0, 6).join(", "));
