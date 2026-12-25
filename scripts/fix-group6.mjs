// תיקוני ציור: הטלה הוסר מהמזבח בשמיני (הבקשה התכוונה לכבש המזבח), סימנים דמויי אותיות בקן של כי תצא, וכיפה בעיר של שמואל ב׳.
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


const s = await load('p-shemini-src.jpg');
const m = await mask(s, [[1206, 520], [1300, 520], [1306, 550], [1396, 584], [1406, 640], [1414, 742], [1452, 768], [1440, 782], [1330, 756], [1268, 716], [1254, 706], [1240, 610], [1206, 572]], 2.5);
// מעתיקים את אבני הרמפה לאורך השיפוע, מלמטה למעלה, כדי שכל נקודה תילקח מאבן שכבר נקייה
for (let y = 795; y > 510; y--) for (let x = 1465; x > 1195; x--) {
  const a = m[y * s.w + x] / 255; if (a < 0.01) continue;
  const wall = y < 497 + (x - 1240) * 0.72 - 2, j = wall ? ((y - 50) * s.w + x + 14) * 3 : ((y + 113) * s.w + x + 150) * 3;
  mix(s, (y * s.w + x) * 3, [s.d[j], s.d[j + 1], s.d[j + 2]], a);
}
// שארית הצל של הטלה
const sh = await mask(s, [[1250, 664], [1271, 657], [1300, 660], [1310, 665], [1298, 684], [1258, 703]], 2);
for (let i = 0; i < sh.length; i++) if (sh[i]) for (let c = 0; c < 3; c++) s.d[i * 3 + c] = Math.min(255, s.d[i * 3 + c] * (1 + 0.4 * sh[i] / 255));
await save(s, 'p-shemini.jpg');
const k = await load('p-ki-tetze.jpg');
await fill(k, [[368, 454], [398, 452], [400, 472], [370, 473]], 4);
await fill(k, [[400, 464], [436, 460], [436, 475], [402, 473]], 4);
await save(k, 'p-ki-tetze2.jpg');
const h = await load('harp.jpg');
await fill(h, [[1222, 508], [1232, 494], [1254, 487], [1276, 489], [1294, 499], [1300, 509]], 3);
await save(h, 'harp2.jpg');
