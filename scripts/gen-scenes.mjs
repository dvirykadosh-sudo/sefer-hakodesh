// ציורים מורכבים לכריכות ספרי התנ״ך: שמיים ועיגול מציור אחד, סצנה מציור אחר,
// והחפצים שבפינה עם כתב חדש במגילה. הרצה: BOOK_DIR=../book node scripts/gen-scenes.mjs [קודים]  → art/tanakh/<קוד>.jpg (לא בגיט), ואז npm run covers:books
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";
const { chromium } = createRequire(import.meta.url)("playwright");

const ROOT = process.env.BOOK_DIR ?? "../book";
const B = (n) => path.join(ROOT, "backgrounds", `${n}.jpg`), N = (n) => `art/nevim/${n}.jpg`;
const v = (ox, oy, pts) => pts.map(([x, y]) => [550 + (x - ox) / 1.4626, 930 + (y - oy) / 1.4626]);
/** חפצים: מאיזה ציור, תחילת הפס בו, קו המתאר שמעל הפס, ואזור הכתב במגילה */
const PROPS = {
  shofar: { from: B("yehoshua"), T: 1110, poly: v(0, 0, [[143, 300], [142, 232], [150, 205], [172, 175], [200, 163], [248, 162], [264, 178], [260, 198], [285, 232], [345, 262], [425, 264], [478, 237], [505, 214], [522, 193], [560, 148], [596, 97], [612, 98], [621, 106], [600, 145], [560, 215], [518, 268], [518, 300]]) },
  crown: { from: B("melachim-a"), T: 1093, poly: v(668, 0, [[803, 300], [803, 240], [822, 226], [868, 218], [955, 100], [983, 64], [1010, 62], [1021, 80], [1018, 98], [1040, 88], [1062, 84], [1052, 34], [1080, 58], [1100, 28], [1128, 50], [1150, 16], [1172, 48], [1200, 24], [1212, 56], [1250, 28], [1240, 84], [1262, 88], [1330, 130], [1322, 152], [1290, 225], [1322, 232], [1312, 262], [1280, 300]]), ink: [[784, 1029], [893, 1041], [864, 1096], [836, 1130], [713, 1124]] },
  harp: { from: B("divrei-hayamim"), T: 1110, poly: v(1336, 0, [[1515, 300], [1520, 255], [1545, 228], [1580, 222], [1690, 145], [1712, 130], [1732, 140], [1730, 162], [1755, 178], [1768, 165], [1790, 105], [1792, 60], [1772, 32], [1782, 10], [1815, 10], [1838, 40], [1885, 48], [1905, 36], [1930, 50], [1932, 80], [1915, 112], [1930, 112], [1950, 135], [1968, 112], [1994, 115], [2000, 150], [1960, 175], [1968, 195], [1950, 230], [1945, 300]]), ink: v(1336, 0, [[1735, 192], [1838, 212], [1802, 318], [1668, 290]]) },
  trowel: { from: B("ezra-nechemya"), T: 1110, poly: v(0, 530, [[180, 830], [184, 785], [205, 764], [240, 762], [345, 678], [372, 660], [396, 668], [392, 690], [410, 712], [505, 722], [512, 716], [545, 718], [558, 740], [575, 742], [603, 712], [625, 706], [630, 726], [618, 750], [610, 830]]), ink: [[823, 1065], [894, 1072], [886, 1100], [883, 1135], [871, 1147], [860, 1151], [802, 1133], [760, 1118], [760, 1100]] },
  scales: { from: B("shoftim"), T: 1104, poly: v(0, 0, [[160, 300], [165, 290], [205, 262], [300, 215], [320, 222], [318, 243], [385, 262], [440, 232], [443, 60], [358, 50], [404, 180], [404, 195], [360, 212], [305, 195], [300, 182], [348, 50], [346, 35], [440, 38], [443, -25], [462, -25], [463, 38], [556, 38], [552, 52], [600, 180], [598, 195], [550, 212], [508, 195], [504, 180], [545, 52], [463, 60], [468, 225], [500, 245], [500, 265], [540, 245], [580, 238], [600, 250], [608, 300]]) },
  horn: { from: B("shmuel-a"), T: 1093, poly: v(668, 0, [[845, 300], [850, 262], [878, 238], [895, 210], [850, 203], [832, 175], [840, 142], [870, 130], [900, 158], [960, 150], [1010, 120], [1035, 90], [1075, 82], [1080, 95], [1050, 108], [1035, 132], [1062, 135], [1060, 155], [1040, 180], [1115, 188], [1110, 150], [1140, 70], [1145, 10], [1180, -10], [1200, 20], [1250, 35], [1270, 5], [1300, -5], [1300, 30], [1285, 60], [1285, 130], [1275, 180], [1298, 180], [1296, 205], [1280, 235], [1275, 300]]) },
  coal: { from: B("yeshayahu"), T: 1110, poly: v(1336, 0, [[1515, 300], [1518, 265], [1550, 232], [1680, 150], [1715, 130], [1730, 140], [1725, 160], [1745, 185], [1800, 190], [1795, 175], [1745, 145], [1745, 130], [1750, 85], [1765, 95], [1768, 125], [1800, 125], [1818, 108], [1845, 125], [1870, 108], [1888, 125], [1870, 165], [1835, 180], [1840, 200], [1900, 205], [1950, 178], [1966, 182], [1960, 205], [1940, 235], [1930, 300]]) },
  almond: { from: B("yirmiyahu"), T: 1093, poly: v(0, 530, [[135, 850], [145, 800], [190, 765], [290, 640], [300, 612], [340, 592], [355, 600], [348, 625], [345, 660], [450, 690], [520, 690], [545, 640], [570, 630], [580, 645], [578, 680], [565, 740], [600, 740], [602, 790], [560, 850]]) },
  olive: { from: B("trei-asar"), T: 1110, poly: v(1336, 530, [[1495, 830], [1500, 785], [1530, 765], [1560, 765], [1660, 680], [1690, 662], [1712, 675], [1708, 695], [1730, 715], [1800, 725], [1812, 718], [1775, 695], [1725, 662], [1722, 650], [1738, 645], [1733, 625], [1742, 595], [1755, 628], [1760, 648], [1790, 652], [1822, 635], [1840, 600], [1850, 598], [1868, 632], [1905, 650], [1915, 615], [1945, 608], [1962, 640], [1945, 685], [1910, 705], [1895, 722], [1912, 722], [1950, 703], [1968, 708], [1962, 735], [1940, 775], [1935, 830]]) },
};
const S = (n) => `art/parashot/${n}.jpg`, twelve = (scene) => ({ base: B("trei-asar"), scene, top: 655, clean: 600, prop: "olive" });
/** base: שמיים ועיגול. scene: [ציור, מרכז אופקי, תחתית, רוחב] ביחס לציור. top: היכן הסצנה מתחילה */
const SCENES = {
  ys: { base: B("tehillim"), scene: [N("joshua"), 0.45, 0.792, 1.1], top: 655, clean: 600, prop: "shofar" },
  sf: { base: B("shoftim"), scene: [N("judges"), 0.5, 0.792, 1.2], top: 640, prop: "scales" },
  sa: { base: B("trei-asar"), scene: [N("samuel-1"), 0.5, 0.792, 1.2], top: 630, clean: 600, prop: "horn" },
  is: { base: B("divrei-hayamim"), scene: [N("isaiah"), 0.5, 0.792, 1.1], top: 655, prop: "coal" },
  jr: { base: B("yirmiyahu"), scene: [N("jeremiah"), 0.5, 0.792, 1.27], top: 625, clean: 640, skip: [400, 640, 738], prop: "almond" },
  // שנים עשר הנביאים: לכל אחד סצנה מתאימה לספרו. זכריה נשאר עם המנורה ושני הזיתים (זכריה ד)
  ho: twelve([S("ekev"), 0.5, 0.79, 1]), jl: twelve([S("bechukotai"), 0.5, 0.79, 1]), am: twelve([S("toldot"), 0.5, 0.79, 1]), ob: twelve([S("vayishlach"), 0.5, 0.79, 1]),
  mi: twelve([S("reeh"), 0.5, 0.79, 1]), na: twelve([S("lech-lecha"), 0.5, 0.775, 1]), hb: { ...twelve([S("vaetchanan"), 0.5, 0.79, 1.12]), top: 630 }, zp: twelve([N("jeremiah"), 0.71, 0.66, 0.57]),
  hg: twelve([B("yeshayahu"), 0.5, 0.783, 0.945]), ml: twelve([N("trei-asar"), 0.5, 0.792, 1.1]),
  ps: { base: B("tehillim"), scene: [N("samuel-2"), 0.5, 0.792, 1.15], top: 645, clean: 600, prop: "harp", ink: ["כֹּל הַנְּשָׁמָה", "תְּהַלֵּל", "יָהּ"] },
  pr: { base: B("trei-asar"), scene: [S("shoftim"), 0.5, 0.79, 1.1], top: 645, clean: 600, prop: "olive" },
  ma: { base: B("melachim-a"), prop: "crown", ink: ["וּשְׁלֹמֹה", "יָשַׁב עַל", "כִּסֵּא דָּוִד"] },
  mb: { base: B("iyov"), scene: [N("kings-2"), 0.5, 0.792, 1.18], top: 640, prop: "crown", ink: ["וַיַּעַל", "אֵלִיָּהוּ", "בַּסְעָרָה"] },
  sb: { base: B("previous/shmuel") },
  ca: { base: B("divrei-hayamim"), prop: "harp", ink: ["לְךָ ה׳", "הַגְּדֻלָּה", "וְהַגְּבוּרָה"] },
  cb: { base: B("divrei-hayamim"), scene: [N("kings-1"), 0.5, 0.745, 1], top: 650, prop: "harp", ink: ["מִי בָכֶם", "מִכׇּל עַמּוֹ", "וְיָעַל"] },
  ne: { base: B("ezra-nechemya"), scene: [N("isaiah"), 0.735, 0.635, 0.53], top: 650, clean: 640, prop: "trowel", ink: ["הוּא", "יַצְלִיחַ", "לָנוּ"] },
};
/** מקום השורות במגילה: [x, y] של אמצע כל שורה, גודל וזווית */
const INK = { crown: [[823, 1055], [808, 1084], [792, 1113], 26, 10], harp: [[853, 1083], [840, 1104], [826, 1125], 21, 10], trowel: [[852, 1082], [838, 1103], [822, 1125], 23, 12] };

const font = fs.readFileSync("public/fonts/frank-ruhl-libre-hebrew-400.woff2").toString("base64");
const uri = async (f) => { const m = await sharp(f).metadata(); const w = Math.min(m.width, Math.floor((m.height * 1004) / 1417)); return `data:image/png;base64,${(await sharp(f).extract({ left: (m.width - w) >> 1, top: 0, width: w, height: m.height }).resize(1004, 1417, { fit: "fill" }).png().toBuffer()).toString("base64")}`; };
const raw = (f) => `data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}`;
fs.mkdirSync("art/tanakh", { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font});font-weight:300 900}</style><p style="font-family:F">א</p>`);
await page.evaluate(() => document.fonts.load("500 20px F", "א"));
const want = process.argv.slice(2);
for (const [code, s] of Object.entries(SCENES)) {
  if (want.length && !want.includes(code)) continue;
  const p = s.prop && PROPS[s.prop];
  const out = await page.evaluate(async ({ base, scene, sc, top, clean, skip, prop, T, poly, inkPoly, ink, at }) => {
    const W = 1004, H = 1417, load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
    const mk = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }); const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; return [c, g]; };
    const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const [cv, g] = mk(); g.drawImage(await load(base), 0, 0);
    if (clean) {
      // הנוף הישן נמחק: צבע השמיים שבצדדים (מחוץ לעיגול ולפסוק) נמתח עד האמצע ולמטה
      const [c6, e] = mk(); for (const [sx, dx, dw] of [[20, 0, W / 2], [W - 180, W / 2, W / 2]]) { e.filter = "blur(7px)"; e.drawImage(cv, sx, clean - 50, 160, 50, dx, clean, dw, 260); e.filter = "none"; }
      e.globalCompositeOperation = "destination-out"; const m = e.createRadialGradient(W / 2, H * 0.2755, 284, W / 2, H * 0.2755, 292); m.addColorStop(0, "#000"); m.addColorStop(1, "transparent"); e.fillStyle = m; e.fillRect(0, 0, W, H);
      const v = e.createLinearGradient(0, clean, 0, clean + 30); v.addColorStop(0, "#000"); v.addColorStop(1, "transparent"); e.fillStyle = v; e.fillRect(0, 0, W, clean + 30);
      g.drawImage(c6, 0, 0);
    }
    if (scene) {
      const im = await load(scene), [cx, yb, wr] = sc, [c2, h] = mk(), sw = im.width * wr, k = W / sw, dw = im.width * k, x = W / 2 - cx * im.width * k, y = T - yb * im.height * k;
      h.drawImage(im, x, y, dw, im.height * k);
      // השלמת הצדדים בתמונת ראי
      if (x > 0) { h.save(); h.translate(x, 0); h.scale(-1, 1); h.drawImage(im, 0, y, dw, im.height * k); h.restore(); }
      if (x + dw < W) { h.save(); h.translate(x + dw, 0); h.scale(-1, 1); h.drawImage(im, -dw, y, dw, im.height * k); h.restore(); }
      if (skip) {
        // שארית המסגרת של הציור המקורי מתחת לעיגול: מכסים אותה בשמיים שלידה
        const [c7, e] = mk(), [x0, x1, y1] = skip, dw2 = x1 - x0; e.drawImage(c2, x1 + 40, y1 - 170, dw2, 170, x0, y1 - 170, dw2, 170);
        e.globalCompositeOperation = "destination-in"; e.filter = "blur(14px)"; e.fillRect(x0 + 26, y1 - 200, dw2 - 52, 178); h.drawImage(c7, 0, 0);
      }
      h.globalCompositeOperation = "destination-in";
      const gr = h.createLinearGradient(0, top, 0, top + 110); gr.addColorStop(0, "transparent"); gr.addColorStop(0.5, "rgba(0,0,0,.55)"); gr.addColorStop(1, "#000");
      h.fillStyle = gr; h.fillRect(0, 0, W, H);
      g.drawImage(c2, 0, 0);
    }
    if (prop) {
      const [c3, q] = mk(); q.drawImage(await load(prop), 0, 0);
      if (ink) {
        // מחיקת הכתב הישן: כל פיקסל כהה מתחלף בממוצע הקלף שסביבו
        const [c4, m] = mk(); path(m, inkPoly); m.fill(); const M = m.getImageData(0, 0, W, H).data, d = q.getImageData(0, 0, W, H), a = d.data, src = a.slice();
        const lum = (i) => (src[i] + src[i + 1] + src[i + 2]) / 3, dark = new Uint8Array(W * H);
        const xs = inkPoly.map((p) => p[0]), ys = inkPoly.map((p) => p[1]), [X0, X1, Y0, Y1] = [Math.min(...xs) | 0, Math.max(...xs) | 0, Math.min(...ys) | 0, Math.max(...ys) | 0];
        for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) if (M[(y * W + x) * 4 + 3] && lum((y * W + x) * 4) < 172) for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) dark[(y + v) * W + x + u] = 1;
        for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const o = y * W + x; if (!M[o * 4 + 3]) continue; const t = [0, 0, 0]; let n = 0; const R = dark[o] ? 13 : 5; for (let v = -R; v <= R; v += 2) for (let u = -R; u <= R; u += 2) { const e = (y + v) * W + x + u; if (dark[e] || lum(e * 4) < 172) continue; n++; for (let j = 0; j < 3; j++) t[j] += src[e * 4 + j]; } if (n) for (let j = 0; j < 3; j++) a[o * 4 + j] = t[j] / n; }
        q.putImageData(d, 0, 0);
        const size = at[3], rot = (at[4] * Math.PI) / 180;
        q.direction = "rtl"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#3a2412";
        ink.forEach((t, i) => { q.save(); q.translate(at[i][0], at[i][1]); q.transform(Math.cos(rot), Math.sin(rot), -0.3, 1, 0, 0); q.font = `600 ${size}px F`; q.fillText(t, 0, 0); q.restore(); });
      }
      // הפס כולו, והחפץ שמעליו לפי קו המתאר
      g.drawImage(c3, 0, T, W, H - T, 0, T, W, H - T);
      const [c5, z] = mk(); z.filter = "blur(.8px)"; path(z, poly); z.fill(); z.filter = "none"; z.globalCompositeOperation = "source-in"; z.drawImage(c3, 0, 0);
      g.save(); g.beginPath(); g.rect(0, 0, W, T); g.clip(); g.drawImage(c5, 0, 0); g.restore();
    }
    return cv.toDataURL("image/jpeg", 0.95).split(",")[1];
  }, { base: await uri(s.base), scene: s.scene && raw(s.scene[0]), sc: s.scene?.slice(1), top: s.top, clean: s.clean, skip: s.skip, prop: p && (await uri(p.from)), T: p?.T, poly: p?.poly, inkPoly: p?.ink, ink: s.ink, at: INK[s.prop] });
  fs.writeFileSync(`art/tanakh/${code}.jpg`, Buffer.from(out, "base64"));
}
await browser.close();
