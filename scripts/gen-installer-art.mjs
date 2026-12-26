// ציורי אשף ההתקנה (BMP של 24 סיביות, כמו ש-NSIS דורש) וסמלי התפילה לשורת המשימות
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), { chromium } = require("playwright"), sharp = require("sharp");
const font = readFileSync("public/fonts/frank-ruhl-libre-hebrew-400.woff2").toString("base64"), pic = (n) => `data:image/webp;base64,${readFileSync(`public/scenes/${n}.webp`).toString("base64")}`;
const b = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
async function bmp(file, w, h, html) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font});font-weight:300 900}*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;direction:rtl;font-family:F;color:#fff}</style>${html}`); await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  const { data } = await sharp(await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })).removeAlpha().raw().toBuffer({ resolveWithObject: true }), row = Math.ceil((w * 3) / 4) * 4, out = Buffer.alloc(54 + row * h);
  out.write("BM"); out.writeUInt32LE(out.length, 2); out.writeUInt32LE(54, 10); out.writeUInt32LE(40, 14); out.writeInt32LE(w, 18); out.writeInt32LE(h, 22); out.writeUInt16LE(1, 26); out.writeUInt16LE(24, 28); out.writeUInt32LE(row * h, 34); out.writeInt32LE(2835, 38); out.writeInt32LE(2835, 42);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (y * w + x) * 3, d = 54 + (h - 1 - y) * row + x * 3; out[d] = data[s + 2]; out[d + 1] = data[s + 1]; out[d + 2] = data[s]; }
  writeFileSync(file, out); await p.close();
}
await bmp("build/installer-sidebar.bmp", 164, 314, `<div style="position:absolute;inset:0;background:url(${pic("library")}) center/cover"></div><div style="position:absolute;inset:0;background:linear-gradient(transparent 45%,#0b1230ee 82%)"></div><div style="position:absolute;bottom:18px;width:100%;text-align:center;font-weight:700;font-size:29px;line-height:1.05">ספר<br>הקודש</div>`);
await bmp("build/installer-header.bmp", 150, 57, `<div style="position:absolute;inset:0;background:#0f1b35"></div><img src="${pic("light-book")}" style="position:absolute;left:0;height:57px;width:62px;object-fit:cover"><div style="position:absolute;right:9px;top:17px;font-weight:700;font-size:17px;white-space:nowrap">ספר הקודש</div>`);
await b.close();
mkdirSync("electron/badges", { recursive: true });
const I = { day: ["#ffd25a", '<circle cx="16" cy="16" r="6.500" fill="#4a2f00"/><path d="M16 3.500v4M16 24.500v4M3.500 16h4M24.500 16h4M7.200 7.200 10 10M22 22l2.800 2.800M24.800 7.200 22 10M10 22l-2.800 2.800" stroke="#4a2f00" stroke-width="2.600" stroke-linecap="round"/>'], dusk: ["#f0893a", '<path d="M8 20a8 8 0 0 1 16 0z" fill="#fff"/><path d="M4 23.500h24" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>'], night: ["#2b4aa8", '<path d="M21.500 19.500A8.500 8.500 0 1 1 13 7.500a7 7 0 0 0 8.500 12z" fill="#fff"/>'], bed: ["#4b3a86", '<path d="M5 9v15M5 20h22v4M27 20v-3a4 4 0 0 0-4-4H12v7" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'] };
for (const [k, [c, s]] of Object.entries(I)) await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="16" fill="${c}"/>${s}</svg>`)).png().toFile(`electron/badges/${k}.png`);
console.log("מוכן");
