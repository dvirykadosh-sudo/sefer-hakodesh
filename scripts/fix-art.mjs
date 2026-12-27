// מתקן בגיליונות (art/foods, לא בגיט) כתב משובש או חסר, ושומר גיליון חדש עם הסיומת -fixed. אחריו מריצים gen-items.mjs
// הנקודות נמדדו בגיליון ברוחב 2000. דורש Playwright (כמו gen-covers.mjs)
import { createRequire } from "node:module";
import fs from "node:fs";
import sharp from "sharp";
const { chromium } = createRequire(import.meta.url)("playwright");
const font = (n) => `url(data:font/${n.split(".")[1]};base64,${fs.readFileSync(`public/fonts/${n}`).toString("base64")})`;
const browser = await chromium.launch({ channel: "chrome" }), page = await browser.newPage({ viewport: { width: 2000, height: 1200 } });
const overlay = async (svg, h) => {
  await page.setContent(`<style>@font-face{font-family:dv;src:${font("david-libre-hebrew-700.woff2")}}body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="2000" height="${h}">${svg}</svg>`);
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: 2000, height: h } });
};
/** ממלא את אזור המסכה מן הצבעים שסביבו, ומוסיף גרעיניות כדי שלא ייראה מרוח */
const fill = (d, W, [x0, y0, x1, y1], inside, grain) => {
  const w = x1 - x0, h = y1 - y0, m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = inside(x + x0, y + y0) ? 1 : 0;
  for (let c = 0; c < 3; c++) {
    const a = new Float32Array(w * h);
    let sum = 0, n = 0;
    for (let i = 0; i < a.length; i++) { a[i] = d[((Math.floor(i / w) + y0) * W + (i % w) + x0) * 3 + c]; if (!m[i]) { sum += a[i]; n++; } }
    for (let i = 0; i < a.length; i++) if (m[i]) a[i] = sum / n;
    for (let k = 0; k < 2500; k++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (m[i]) a[i] += 1.85 * ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) / 4 - a[i]); }
    for (let i = 0; i < a.length; i++) if (m[i]) d[((Math.floor(i / w) + y0) * W + (i % w) + x0) * 3 + c] = Math.max(0, Math.min(255, a[i]));
  }
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * grain, gw = Math.ceil(w / 3) + 2, g = Array.from({ length: gw * (Math.ceil(h / 3) + 2) }, r);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) {
    const u = x / 3, v = y / 3, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, z = (g[j * gw + i] * (1 - p) + g[j * gw + i + 1] * p) * (1 - q) + (g[(j + 1) * gw + i] * (1 - p) + g[(j + 1) * gw + i + 1] * p) * q;
    for (let c = 0; c < 3; c++) { const k = ((y + y0) * W + x + x0) * 3 + c; d[k] = Math.max(0, Math.min(255, d[k] + z)); }
  }
};
/** תבליט: צל מימין למטה, אור משמאל למעלה, ומעליהם הצורה */
const relief = (s, [dark, light, mid], o = 1.6) => `<g fill="${dark}" stroke="${dark}" transform="translate(${o} ${o})">${s}</g><g fill="${light}" stroke="${light}" transform="translate(${-o * 0.7} ${-o * 0.7})">${s}</g><g fill="${mid}" stroke="${mid}">${s}</g>`;
/** אותיות על קשת, הראשונה מימין. זווית 0 היא למעלה */
const arc = (t, cx, cy, r, size, from, step) => [...t].map((c, i) => { const a = from - i * step, q = (a * Math.PI) / 180; return `<text font-family="dv" font-size="${size}" stroke-width="${size / 22}" text-anchor="middle" transform="translate(${cx + r * Math.sin(q)} ${cy - r * Math.cos(q)}) rotate(${a})">${c}</text>`; }).join("");
const edit = async (from, to, fn) => {
  const { data, info } = await sharp(`art/foods/${from}.jpg`).resize(2000).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const layers = await fn(data, info.width, info.height);
  await sharp(await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).composite(layers).png().toBuffer()).jpeg({ quality: 96 }).toFile(`art/foods/${to}.jpg`);
};

// הציץ: "קדש לה׳" במקום עיטור הפרחים. בשיטה אחת, כעדות רבי אליעזר ברבי יוסי (שבת סג ע״ב)
await edit("garments", "tzitz-fixed", async (d, W, H) => {
  const top = (x) => 897 - 0.00125 * (x - 1620) ** 2;
  fill(d, W, [1425, 840, 1818, 985], (x, y) => x > 1436 && x < 1806 && y > top(x) + 4 && y < top(x) + 71, 7);
  const s = [["ק", 1738], ["ד", 1692], ["ש", 1638], ["ל", 1562], ["ה", 1514], ["׳", 1480]].map(([c, x]) => `<text font-family="dv" font-size="62" stroke-width="1.4" text-anchor="middle" transform="translate(${x} ${top(x) + 57}) rotate(${(Math.atan(-0.0025 * (x - 1620)) * 180) / Math.PI})">${c}</text>`).join("");
  return [{ input: await overlay(relief(s, ["#5d3a0c", "#fff0b0", "#e2b24c"], 2.2), H) }];
});
// מטבע הכסף: כתובת אמיתית ממטבעות ימי המרד, במקום אותיות לועזיות חסרות פשר
await edit("weights-a", "coins-fixed", async (d, W, H) => {
  fill(d, W, [255, 670, 542, 950], (x, y) => { const r = Math.hypot(x - 398, y - 814); return r > 88 && r < 128 && !(y > 896 && x > 347 && x < 453); }, 16);
  return [{ input: await overlay(relief(arc("שקל ישראל", 398, 814, 94, 47, 70, 17.5), ["#3b3530", "#f1ede7", "#bdb6ae"], 1.9), H) }];
});
// צרור הכסף: על המטבעות הקטנים היו פנים, ובמקומן פרח פשוט
await edit("weights-b", "sack-fixed", async (d, W, H) => {
  const el = (cx, cy, rx, ry) => (x, y) => { const a = 0.13, u = (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), v = (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a); return (u / rx) ** 2 + (v / ry) ** 2 < 1; };
  const face = el(1685, 995, 53, 32), back = el(1775, 971, 50, 27), over = el(1685, 998, 67, 44);
  fill(d, W, [1615, 935, 1845, 1045], (x, y) => face(x, y) || (back(x, y) && !over(x, y)), 14);
  const lily = (x, y, k) => `<g transform="translate(${x} ${y}) rotate(-7) scale(${k} ${k * 0.6})" stroke-width="1"><path d="M0 -30Q11 -14 0 2Q-11 -14 0 -30Z"/><path d="M-6 4Q-28 0 -30 -20Q-8 -18 -6 4Z"/><path d="M6 4Q28 0 30 -20Q8 -18 6 4Z"/><path d="M0 2V28" fill="none" stroke-width="4"/></g>`;
  return [{ input: await overlay(relief(lily(1685, 996, 1), ["#4c4a47", "#f6f4f0", "#bcb9b4"], 1.2) + relief(lily(1786, 972, 0.8), ["#46290f", "#e0b27a", "#a5713f"], 1.1), H) }];
});
// תפילין של ראש: שי״ן של ארבעה ראשים בצד שמאל של המניח, וחריצים בין ארבעת הבתים
await edit("mitzva2", "tefillin-fixed", async (d, W, H) => {
  const head = (x, k) => `<path d="M${x - 7} 20L${x + 7} 16L${x + 8} 28L${x + 2} 31L${x - 6} 31Z" stroke-width="1.5" stroke-linejoin="round"/><path d="M${x} 28Q${x + 1} 58 ${k} 84" fill="none" stroke-width="6.5" stroke-linecap="round"/>`;
  const shin = `<g transform="matrix(.94 -.43 0 1.05 1614 211)">${relief(`${head(19, 27)}${head(40, 42)}${head(61, 57)}${head(82, 74)}<path d="M25 85H75" fill="none" stroke-width="8" stroke-linecap="round"/>`, ["#000", "#a29d97", "#3d3b3a"], 1.8)}</g>`;
  const g = [0.25, 0.5, 0.75].map((u) => { const x = 1520 + 94 * u, y = 169 + 42 * u; return `M${x + 91} ${y - 41.5}L${x} ${y}V${y + 104}`; }).join("");
  return [{ input: await overlay(`<path d="${g}" fill="none" stroke="#8b8783" stroke-width="1.4" transform="translate(1.7 .6)" opacity=".75"/><path d="${g}" fill="none" stroke="#000" stroke-width="2.4"/>${shin}`, H) }];
});
// תפילין של יד: אותו ציור בלי שי״ן ובלי חריצים, הפוך כדי שלא יהיו שני ציורים זהים
await sharp("art/foods/mitzva2.jpg").resize(2000).flop().jpeg({ quality: 96 }).toFile("art/foods/tefillin-hand.jpg");
await browser.close();
