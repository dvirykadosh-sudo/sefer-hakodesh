// תיקוני ציור: שש מצות בכל מערכת (ויקרא כ״ד, ו), הסרת צורות דמויות צלב בפקודי, והחלקת סימנים דמויי אותיות בתרומה.
import sharp from "sharp";
const D = "art/scenes/";
const load = async (f) => { const { data, info } = await sharp(D + f).resize(2000).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const save = (o, f) => sharp(o.d, { raw: { width: o.w, height: o.h, channels: 3 } }).jpeg({ quality: 95 }).toFile(D + f);
const mask = async (o, pts, blur) => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${o.w}" height="${o.h}"><rect width="100%" height="100%"/><polygon fill="#fff" points="${pts.map((p) => p.join()).join(" ")}"/></svg>`)).blur(blur).extractChannel(0).raw().toBuffer());
const mix = (o, i, src, a) => { for (let c = 0; c < 3; c++) o.d[i + c] = Math.round(o.d[i + c] * (1 - a) + src[c] * a); };
const lerp = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); } return pts.at(-1)[1]; };

// המצה העליונה יורדת על השנייה, והרקע שמעליה נמתח אל הפס שהתפנה
async function dropLayer(o, back, front, dy, copyFrom = Infinity, period = 41) {
  const src = Buffer.from(o.d), H = 90, x0 = back[0][0], x1 = back.at(-1)[0];
  const m = await mask(o, [...back.map(([x, y]) => [x, y - 2]), ...front].map(([x, y]) => [x, y + dy]), 1.2);
  for (let x = x0 - 6; x <= x1 + (copyFrom < Infinity ? 24 : 6); x++) {
    const e = Math.round(lerp(back, x)) - 6, L = H + dy + 14;
    // מאחורי הערמה השמאלית: ממשיכים את שכבות הערמה הימנית, שכבה אחת למטה
    if (x >= copyFrom) {
      const a = Math.max(0, Math.min(1, (x - copyFrom - 36) / 30)), z = Math.max(0, Math.min(1, (x - x1) / 22));
      for (let y = e; y < e + dy + 14; y++) for (let c = 0; c < 3; c++) { const i = (y * o.w + x) * 3 + c; o.d[i] = Math.round(src[i] * z + (1 - z) * (src[i - period * o.w * 3] * (1 - a) + src[((y + 36) * o.w + x + 110) * 3 + c] * a)); }
      continue;
    }
    for (let k = 0; k < L; k++) {
      const s = e - H + (k * (H - 1)) / L, y = e - H + k, f = Math.floor(s), t = s - f, i = (y * o.w + x) * 3, a = (f * o.w + x) * 3, b = a + o.w * 3;
      for (let c = 0; c < 3; c++) o.d[i + c] = Math.round(src[a + c] * (1 - t) + src[b + c] * t);
    }
  }
  for (let y = 250; y < 660; y++) for (let x = x0 - 12; x <= x1 + 12; x++) { const a = m[y * o.w + x] / 255; if (a) { const j = ((y - dy) * o.w + x) * 3; mix(o, (y * o.w + x) * 3, [src[j], src[j + 1], src[j + 2]], a); } }
}
// מילוי חלק: הצבע נמשך מהשוליים
async function fill(o, pts, grain = 5) {
  const m = await mask(o, pts, 0.8), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [l, r, t, b] = [Math.min(...xs) - 4, Math.max(...xs) + 4, Math.min(...ys) - 4, Math.max(...ys) + 4], w = r - l + 1, h = b - t + 1;
  let v = new Float32Array(w * h * 3); const hole = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { hole[y * w + x] = m[(y + t) * o.w + x + l] > 20 && x && y && x < w - 1 && y < h - 1 ? 1 : 0; for (let c = 0; c < 3; c++) v[(y * w + x) * 3 + c] = o.d[((y + t) * o.w + x + l) * 3 + c]; }
  for (let n = 0; n < 2500; n++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (hole[y * w + x]) for (let c = 0; c < 3; c++) { const i = (y * w + x) * 3 + c; v[i] = (v[i - 3] + v[i + 3] + v[i - w * 3] + v[i + w * 3]) / 4; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hole[y * w + x]) { const g = (Math.sin(x * 1.7 + y * 0.6) + Math.sin(x * 0.5 - y * 1.9)) * grain * 0.4; for (let c = 0; c < 3; c++) o.d[((y + t) * o.w + x + l) * 3 + c] = Math.max(0, Math.min(255, Math.round(v[(y * w + x) * 3 + c] + g))); }
}

const e = await load("p-emor-src.jpg");
await dropLayer(e, [[890, 354], [1050, 322], [1206, 293], [1340, 328], [1476, 366]], [[1476, 380], [1330, 418], [1187, 462], [1040, 412], [890, 366]], 36);
await dropLayer(e, [[397, 427], [580, 394], [761, 360], [900, 410], [1042, 458]], [[1042, 472], [850, 522], [665, 570], [530, 508], [397, 440]], 39, 884);
await save(e, "p-emor.jpg");

const p = await load("p-pekudei-src.jpg");
await fill(p, [[1092, 577], [1104, 577], [1106, 616], [1091, 614]], 3); // העמוד שמעל הקורה
await fill(p, [[1634, 559], [1664, 559], [1664, 584], [1654, 584], [1652, 582], [1640, 580], [1634, 574]], 4); // המוט שבין האוהלים
await save(p, "p-pekudei.jpg");

const t = await load("p-terumah.jpg");
await fill(t, [[342, 670], [402, 666], [408, 686], [350, 692]], 6);
await fill(t, [[398, 700], [440, 697], [450, 722], [410, 726]], 6);
await save(t, "p-terumah2.jpg");
