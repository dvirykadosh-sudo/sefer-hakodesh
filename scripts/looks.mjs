// בדיקת מראה: מצלם דפים לפני שינוי ואחריו, ומראה איפה השתנו פיקסלים.
//   npm run looks -- save      (לפני השינוי)
//   npm run looks -- compare   (אחרי השינוי; תמונות ההבדל ב-looks/diff)
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import sharp from "sharp";
const { chromium } = createRequire(import.meta.url)("playwright");
const mode = process.argv[2] === "compare" ? "after" : "before", base = (process.env.BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const PAGES = (process.argv[3] ?? "/library /settings /siddur /kids /disputes /bracha /sugyot /mitzvot /help /accessibility").split(" "), SIZES = [[1280, 900], [390, 844]], LIMIT = 0.5;
const name = (p, w) => `${p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home"}-${w}.png`;
for (const d of ["looks/before", "looks/after", "looks/diff"]) mkdirSync(d, { recursive: true });
const b = await chromium.launch({ channel: process.env.PW_CHANNEL }); let changed = 0;
for (const [w, h] of SIZES) {
  // זמן ואקראיות קבועים, כדי שההבדל יבוא רק מהקוד
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", serviceWorkers: "block", locale: "he-IL", timezoneId: "Asia/Jerusalem" });
  await c.addInitScript(() => { let n = 7; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647; });
  for (const p of PAGES) {
    const g = await c.newPage(); await g.goto(base + p, { waitUntil: "load" }); await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(500);
    const f = `looks/${mode}/${name(p, w)}`; writeFileSync(f, await g.screenshot({ animations: "disabled" })); await g.close();
    if (mode !== "after") continue;
    const old = `looks/before/${name(p, w)}`; if (!existsSync(old)) { console.log(`? ${p} ${w}: אין תמונה קודמת`); continue; }
    const [x, y] = await Promise.all([old, f].map((q) => sharp(q).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
    if (x.info.width !== y.info.width || x.info.height !== y.info.height) { changed++; console.log(`✗ ${p} ${w}: המידות השתנו`); continue; }
    const out = Buffer.alloc(x.data.length); let n = 0;
    for (let i = 0; i < x.data.length; i += 3) { const d = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2])); if (d > 24) { n++; out[i] = 255; } else { out[i] = y.data[i] / 3; out[i + 1] = y.data[i + 1] / 3; out[i + 2] = y.data[i + 2] / 3; } }
    const pc = (n * 100) / (x.data.length / 3); if (pc > LIMIT) { changed++; await sharp(out, { raw: { width: x.info.width, height: x.info.height, channels: 3 } }).png().toFile(`looks/diff/${name(p, w)}`); }
    console.log(`${pc > LIMIT ? "✗" : "✓"} ${p} ${w}: ${pc.toFixed(2)}% השתנה`);
  }
  await c.close();
}
await b.close();
console.log(mode === "before" ? "נשמר המצב לפני" : changed ? `${changed} מסכים השתנו. ההבדל באדום ב-looks/diff` : "שום מסך לא השתנה");
process.exitCode = changed ? 1 : 0;
