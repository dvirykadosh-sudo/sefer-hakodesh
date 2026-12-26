// תמונת שיתוף לכל דף קבוע: public/og/pg-*.jpg ו-src/data/og-pages.json. דורש שרת פועל ב-BASE_URL
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), { chromium } = require("playwright"), sharp = require("sharp");
const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const skip = /\[|\/admin|offline|\(|\/api|components|open|random|embed/, paths = execSync("git ls-files -co --exclude-standard src/app").toString().trim().split("\n").filter((f) => f.endsWith("/page.tsx") && !skip.test(f)).map((f) => f.slice(7, -9)).filter(Boolean);
const font = (f) => `data:font/woff2;base64,${readFileSync(`public/fonts/${f}.woff2`).toString("base64")}`, esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const css = `@font-face{font-family:F;src:url(${font("frank-ruhl-libre-hebrew-400")});font-weight:300 900}@font-face{font-family:P;src:url(${font("ibm-plex-sans-hebrew-hebrew-400")})}*{box-sizing:border-box;margin:0}body{direction:rtl;width:1200px;height:630px;position:relative;overflow:hidden;background:#0b1229;color:#fff6e0}img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}div{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:60px 72px;background:linear-gradient(#0b122900 8%,#0b1229cc 58%,#0b1229f5)}h1{font:900 104px/1.05 F}p{margin-top:18px;font:400 36px/1.4 P;color:#eadfc6}b{margin-top:22px;font:700 34px F;color:#efc271}`;
const b = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}), out = [], bad = [];
const work = async () => {
  const p = await b.newPage(), q = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (let x; (x = paths.shift()); ) {
    try {
      const r = await p.goto(BASE + x, { waitUntil: "domcontentloaded" });
      const d = await p.evaluate(() => ({ t: document.querySelector("main h1, h1")?.textContent?.trim() ?? "", d: document.querySelector('meta[name="description"]')?.content ?? "", s: document.querySelector("[data-scene]")?.dataset.scene }));
      const t = (d.t.length && d.t.length < 34 ? d.t : (await p.title()).split(/ [·|] /)[0]);
      if (!r.ok() || !t || t.length > 60) { bad.push(x); continue; }
      const desc = d.d.length > 110 ? `${d.d.slice(0, 108).replace(/\s\S*$/, "")}…` : d.d;
      await q.setContent(`<style>${css}</style><img src="data:image/webp;base64,${readFileSync(`public/scenes/${d.s ?? "library"}.webp`).toString("base64")}"><div><h1 style="font-size:${t.length > 20 ? 76 : 104}px">${esc(t)}</h1><p>${esc(desc)}</p><b>ספר הקודש</b></div>`);
      await q.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
      const n = x.slice(1).replace(/\//g, "-");
      await sharp(await q.screenshot()).jpeg({ quality: 74, mozjpeg: true }).toFile(`public/og/pg-${n}.jpg`); out.push(n);
    } catch (e) { bad.push(`${x} ${e.message.slice(0, 30)}`); }
  }
};
await Promise.all([1, 2, 3, 4].map(work));
writeFileSync("src/data/og-pages.json", `${JSON.stringify(out.sort())}\n`);
await b.close(); console.log(out.length, "חסר:", bad.join(", "));
