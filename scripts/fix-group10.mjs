// הסרת צלבים מכתרי התורה, מארון הקודש ומהספסלים, וחוד של מגדל באופק.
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

const disc = (x, y, rx, ry = rx) => Array.from({ length: 24 }, (_, i) => [Math.round(x + rx * Math.cos((i * Math.PI) / 12)), Math.round(y + ry * Math.sin((i * Math.PI) / 12))]);

const t = await load('simchat-torah.jpg');
await fill(t, [[959, 94], [993, 94], [993, 119], [983, 129], [969, 129], [959, 119]], 4);
await fill(t, [[1189, 246], [1218, 246], [1218, 267], [1209, 272], [1199, 272], [1189, 267]], 4);
await save(t, 'simchat-torah2.jpg');

const s = await load('selichot.jpg');
await fill(s, [[1411, 288], [1441, 288], [1441, 311], [1433, 315], [1420, 315], [1411, 311]], 4);
await save(s, 'selichot2.jpg');

const y = await load('yom-kippur.jpg');
await fill(y, disc(448, 933, 25, 25), 6);
await fill(y, disc(1562, 908, 19, 24), 6);
await fill(y, disc(1889, 979, 28, 28), 6);
await fill(y, [[654, 104], [672, 104], [672, 119], [654, 119]], 4);
await save(y, 'yom-kippur2.jpg');

const a = await load('asara.jpg');
await fill(a, [[1743, 350], [1753, 350], [1754, 375], [1742, 375]], 3);
await save(a, 'asara2.jpg');
