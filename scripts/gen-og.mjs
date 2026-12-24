// בונה תמונות שיתוף (1200x630) לדפים הראשיים, לכל תחום בספרייה ולכל מחלוקת במאגר, ומסכי פתיחה לאייפון.
// רק תמונות של ספרים, בלי שרת:  node scripts/gen-og.mjs books ys sf
// הרצה: שרת רץ + Playwright זמין:  BASE_URL=http://localhost:3100 PW_CHANNEL=chrome node scripts/gen-og.mjs
import { createRequire } from "node:module";
import fs from "node:fs";

const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "public/og";
fs.mkdirSync(OUT, { recursive: true });

const only = process.argv[2] === "books" ? new Set(process.argv.slice(3)) : null;
const res = only ? Response.json([]) : await fetch(`${BASE}/api/disputes`);
if (!res.ok) throw new Error(`/api/disputes ${res.status}`);
const raw = await res.json();
const disputes = Array.isArray(raw) ? raw : raw.disputes;
const pages = [
  ["home", "ספר הקודש", "הספרייה, המפרשים ומפת המחלוקות", "#c9a45c"],
  ["disputes", "מפת המחלוקות", "מי אומר מה, ולמה", "#c9a45c"],
  ["tanakh", "תנ״ך", "עם כל המפרשים", "#d7a94b"], ["mishnah", "משנה", "עם ברטנורא ותוספות יום טוב", "#7fb29a"], ["bavli", "תלמוד בבלי", "צורת הדף, רש״י ותוספות", "#d98a73"], ["yerushalmi", "תלמוד ירושלמי", "עם פני משה וקרבן העדה", "#8fa6d8"],
  ["tosefta", "תוספתא", "לצד המשנה", "#7fb29a"], ["midrash", "מדרש", "מדרשי הלכה ואגדה", "#c08fb0"], ["halakha", "הלכה", "רמב״ם, טור ושולחן ערוך", "#86b0c4"], ["machshava", "מחשבה ומוסר", "ספרי היסוד", "#b9a07a"],
];
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = (f) => `data:font/woff2;base64,${fs.readFileSync(`public/fonts/${f}.woff2`).toString("base64")}`;
const css = `@font-face{font-family:F;src:url(${font("frank-ruhl-libre-hebrew-400")});font-weight:300 900}@font-face{font-family:P;src:url(${font("ibm-plex-sans-hebrew-hebrew-400")})}
*{box-sizing:border-box;margin:0}body{direction:rtl;background:#0f1a34;color:#f3ead6;font-family:F,serif}`;
const card = (title, sub, color, foot) => `<style>${css}body{width:1200px;height:630px;padding:70px 84px;display:flex;flex-direction:column;border-inline-start:22px solid ${color}}
h1{font-size:${title.length > 26 ? 76 : title.length > 14 ? 96 : 132}px;line-height:1.1;font-weight:700}p{font-family:P;font-size:38px;line-height:1.4;margin-top:26px;color:#d6cdb9}footer{margin-top:auto;font-size:34px;color:${color}}</style><h1>${esc(title)}</h1><p>${esc(sub)}</p><footer>${esc(foot)}</footer>`;
const logo = fs.readFileSync("public/covers/site.webp").toString("base64");

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const names = [];
const b64 = (f) => fs.readFileSync(f).toString("base64");
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const shot = async (name, html) => {
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  names.push(name);
};
for (const [n, t, s, c] of only ? [] : pages) await shot(n, card(t, s, c, n === "home" ? "לימוד תורה בעברית" : "ספר הקודש"));
for (const d of disputes) {
  const who = d.positions.map((p) => p.holders.map((h) => h.nameHe).join(" ו")).join(" / ");
  await shot(`d-${d.ref}.${d.segment}`.replace(/[^\w.-]/g, "_"), card(d.topic, who, "#c9a45c", `${d.heRef} · ספר הקודש`));
}
// תמונה לכל ספר ולכל פרשה: הכריכה עצמה ליד השם
const index = JSON.parse(fs.readFileSync("content/library/index.json", "utf8"));
for (const s of index.sections) for (const b of s.books) {
  if (only && !only.has(b.code)) continue;
  const items = [[`cov-${b.code}`, `book-${b.code}`, b.he, `${s.he} · ספר עיון על כל הספר`], ...(b.parashot ?? []).map((p) => [`cov-${b.code}-${p.id}`, `${b.code}-${p.id}`, p.he, `פרשת השבוע · ספר ${b.he}`])];
  for (const [name, file, he, sub] of items) {
    await page.setContent(`<style>${css}body{width:1200px;height:630px;display:flex;align-items:center;gap:70px;padding:0 80px;background:linear-gradient(115deg,#0b1229,#1c2c57)}img{height:560px;border-radius:5px;box-shadow:-3px 2px 0 #e9dcbb,-7px 5px 0 #7d6a44,-24px 26px 50px #000a}h1{font-size:${he.length > 9 ? 92 : 124}px;line-height:1.05}p{font-family:P;font-size:34px;margin-top:22px;color:#cfd6ea}footer{margin-top:60px;font-size:32px;color:#f2c97c}</style><img src="data:image/webp;base64,${b64(`public/covers/${file}.webp`)}"><div><h1>${esc(he)}</h1><p>${esc(sub)}</p><footer>ספר הקודש</footer></div>`);
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    await page.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 80 });
    names.push(name);
  }
}
if (only) {
  await browser.close();
  console.log(`${names.length} תמונות`);
  process.exit(0);
}
fs.writeFileSync("src/data/og.json", JSON.stringify([...new Set(names)]) + "\n");
const src = fs.readFileSync("src/lib/og.ts", "utf8").match(/SPLASH_SIZES = (\[\[.*?\]\])/)[1];
for (const [w, h, r] of JSON.parse(src)) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: r });
  await p.setContent(`<style>${css}body{height:100vh;display:grid;place-content:center;justify-items:center;gap:22px}img{width:190px;border-radius:3px;box-shadow:-2px 2px 0 #e9dcbb,-4px 4px 0 #7d6a44,-14px 18px 34px #000a}h1{font-size:40px}</style><img src="data:image/webp;base64,${logo}"><h1>ספר הקודש</h1>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${OUT}/splash-${w}x${h}.png` });
  await p.close();
}
await browser.close();
console.log(`${names.length} תמונות שיתוף, ומסכי פתיחה`);
