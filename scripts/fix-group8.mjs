// תיקוני ציור: מגדל וכיפה ברות, כיפות באיכה, כבלי חשמל בצפניה, סימנים קטנים במלאכי, בשיר השירים ובמגל של רות.
import sharp from "sharp";
const D = "art/scenes/";
const load = async (f) => { const { data, info } = await sharp(D + f).resize(2000).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const save = (o, f) => sharp(o.d, { raw: { width: o.w, height: o.h, channels: 3 } }).jpeg({ quality: 95 }).toFile(D + f);
const mask = async (o, pts, blur) => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${o.w}" height="${o.h}"><rect width="100%" height="100%"/><polygon fill="#fff" points="${pts.map((p) => p.join()).join(" ")}"/></svg>`)).blur(blur).extractChannel(0).raw().toBuffer());
const mix = (o, i, src, a) => { for (let c = 0; c < 3; c++) o.d[i + c] = Math.round(o.d[i + c] * (1 - a) + src[c] * a); };
// מילוי חלק: הצבע נמשך מהשוליים
async function fill(o, pts, grain = 5) {
  const m = await mask(o, pts, 0.8), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [l, r, t, b] = [Math.min(...xs) - 4, Math.max(...xs) + 4, Math.min(...ys) - 4, Math.max(...ys) + 4], w = r - l + 1, h = b - t + 1;
  let v = new Float32Array(w * h * 3); const hole = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { hole[y * w + x] = m[(y + t) * o.w + x + l] > 20 && x && y && x < w - 1 && y < h - 1 ? 1 : 0; for (let c = 0; c < 3; c++) v[(y * w + x) * 3 + c] = o.d[((y + t) * o.w + x + l) * 3 + c]; }
  for (let n = 0; n < 2500; n++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (hole[y * w + x]) for (let c = 0; c < 3; c++) { const i = (y * w + x) * 3 + c; v[i] = (v[i - 3] + v[i + 3] + v[i - w * 3] + v[i + w * 3]) / 4; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hole[y * w + x]) { const g = (Math.sin(x * 1.7 + y * 0.6) + Math.sin(x * 0.5 - y * 1.9)) * grain * 0.4; for (let c = 0; c < 3; c++) o.d[((y + t) * o.w + x + l) * 3 + c] = Math.max(0, Math.min(255, Math.round(v[(y * w + x) * 3 + c] + g))); }
}



// העתקת רקע נקי אל תוך מצולע, מהיסט קבוע
async function clone(o, pts, dx, dy, blur = 1.2) {
  const m = await mask(o, pts, blur), src = Buffer.from(o.d), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  for (let y = Math.min(...ys) - 5; y <= Math.max(...ys) + 5; y++) for (let x = Math.min(...xs) - 5; x <= Math.max(...xs) + 5; x++) {
    const a = m[y * o.w + x] / 255, j = ((y + dy) * o.w + x + dx) * 3;
    if (a) mix(o, (y * o.w + x) * 3, [src[j], src[j + 1], src[j + 2]], a);
  }
}
const line = (a, b, r = 4) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * r, ny = ((b[0] - a[0]) / l) * r; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]].map((p) => p.map(Math.round)); };

const r = await load('harvest.jpg');
await clone(r, [[1456, 200], [1486, 200], [1486, 239], [1456, 239]], 32, 0);
await clone(r, [[1287, 226], [1322, 226], [1322, 239], [1287, 239]], -36, 0);
await fill(r, [[858, 796], [880, 796], [882, 812], [860, 812]], 4);
await save(r, 'harvest2.jpg');

const e = await load('eicha.jpg');
await clone(e, [[1006, 518], [1022, 502], [1046, 496], [1072, 502], [1090, 517]], 0, -24);
await fill(e, [[1112, 583], [1130, 562], [1164, 552], [1200, 560], [1224, 583]], 4);
await fill(e, [[1541, 593], [1560, 570], [1602, 560], [1646, 570], [1672, 592]], 4);
await fill(e, [[1200, 566], [1204, 556], [1216, 556], [1222, 566]], 3);
await clone(e, [[1792, 534], [1806, 518], [1828, 510], [1852, 518], [1868, 533]], 0, -25);
await clone(e, [[1236, 557], [1244, 545], [1256, 540], [1270, 547], [1277, 557]], 0, -18);
await save(e, 'eicha2.jpg');

const z = await load('candle-alley.jpg');
for (const [a, b, k] of [[[1590, 141], [1566, 197]], [[1566, 197], [1553, 238]], [[1553, 238], [1539, 253]], [[1518, 290], [1504, 322]], [[1504, 322], [1484, 347]], [[1500, 326], [1476, 342]], [[1484, 340], [1462, 372], 6], [[1450, 349], [1492, 349]], [[1456, 349], [1457, 372], 3]]) await fill(z, line(a, b, k ?? 5), 4);
await save(z, 'candle-alley2.jpg');

const g = await load('rose-garden.jpg');
await fill(g, [[246, 658], [266, 658], [266, 674], [246, 674]], 5);
await save(g, 'rose-garden2.jpg');

const l = await load('sunrise-scroll.jpg');
await fill(l, [[1928, 1052], [1960, 1052], [1978, 1076], [1974, 1088], [1930, 1088]], 7);
await save(l, 'sunrise-scroll2.jpg');

const k = await load('kabbalat.jpg');
await clone(k, [[1414, 456], [1436, 456], [1436, 487], [1414, 487]], -32, 0);
await save(k, 'kabbalat2.jpg');

const j = await load('jerusalem-day.jpg');
await clone(j, [[1569, 353], [1592, 353], [1592, 384], [1569, 384]], 26, 0);
await clone(j, [[1318, 535], [1322, 524], [1332, 519], [1343, 524], [1348, 535]], 34, 2);
await fill(j, [[1178, 568], [1184, 555], [1200, 552], [1202, 568]], 4);
await fill(j, [[1633, 582], [1640, 570], [1652, 566], [1664, 570], [1671, 582]], 4);
await save(j, 'jerusalem-day2.jpg');
