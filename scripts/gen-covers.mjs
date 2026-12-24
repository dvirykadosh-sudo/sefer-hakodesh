// בונה את כריכות 39 הספרים לאתר מציורי הכריכות של "ספר שלם" (../book/backgrounds), בשני גדלים, וגם את כריכת האתר, האייקונים ותמונות השיתוף.
// לכל ספר השם שלו: שנים-עשר הנביאים, עזרא ונחמיה מקבלים את שמם בתוך העיגול; שמואל, מלכים ודברי הימים בפס התחתון.
// תיקיית ../book נקראת בלבד. הרצה: PW_CHANNEL=chrome node scripts/gen-covers.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(process.env.BOOK_DIR ?? "../book");
const OUT = "public/covers";
const [W, H] = [1004, 1417];
const bg = (n) => `backgrounds/${n}.jpg`;
const TREI = [["ho", "הושע"], ["jl", "יואל"], ["am", "עמוס"], ["ob", "עובדיה"], ["jn", "יונה"], ["mi", "מיכה"], ["na", "נחום"], ["hb", "חבקוק"], ["zp", "צפניה"], ["hg", "חגי"], ["zc", "זכריה"], ["ml", "מלאכי"]];
/** קוד: [ציור, שם בעיגול או null, פס עליון או null, פס תחתון או null] */
const BOOKS = {
  gn: ["covers/sefer-bereshit.png"], ex: ["covers/sefer-shemot.png"], lv: ["covers/sefer-vayikra.png"], nu: ["covers/sefer-bamidbar.png"], dt: ["covers/sefer-devarim.png"],
  ys: [bg("yehoshua"), null, null, "יהושע"], sf: [bg("shoftim")],
  sa: [bg("shmuel-a"), null, null, "שמואל א׳"], sb: [bg("shmuel-b"), null, null, "שמואל ב׳"], ma: [bg("melachim-a"), null, null, "מלכים א׳"], mb: [bg("melachim-b"), null, null, "מלכים ב׳"],
  is: [bg("yeshayahu")], jr: [bg("yirmiyahu")], ez: [bg("yechezkel")],
  ...Object.fromEntries(TREI.map(([c, he]) => [c, [bg("trei-asar"), he, null, `${he}, מתרי עשר`]])),
  ps: [bg("tehillim")], pr: [bg("mishlei")], jb: [bg("iyov")], ss: [bg("shir-hashirim")], ru: [bg("rut")], lm: [bg("eicha")], ec: [bg("kohelet")], es: [bg("esther")], dn: [bg("daniel")],
  er: [bg("ezra-nechemya"), "עזרא", null, "עזרא"], ne: [bg("ezra-nechemya"), "נחמיה", null, "נחמיה"],
  ca: [bg("divrei-hayamim"), null, null, "דברי הימים א׳"], cb: [bg("divrei-hayamim"), null, null, "דברי הימים ב׳"],
  site: [bg("bereshit"), "ספר הקודש", "תורה נביאים וכתובים", "ספר הקודש", "מקרא, משנה, תלמוד, מדרש והלכה"],
};

const TITLES = {"gn":"Genesis","ex":"Exodus","lv":"Leviticus","nu":"Numbers","dt":"Deuteronomy","ys":"Joshua","sf":"Judges","sa":"I Samuel","sb":"II Samuel","ma":"I Kings","mb":"II Kings","is":"Isaiah","jr":"Jeremiah","ez":"Ezekiel","ho":"Hosea","jl":"Joel","am":"Amos","ob":"Obadiah","jn":"Jonah","mi":"Micah","na":"Nahum","hb":"Habakkuk","zp":"Zephaniah","hg":"Haggai","zc":"Zechariah","ml":"Malachi","ps":"Psalms","pr":"Proverbs","jb":"Job","ss":"Song of Songs","ru":"Ruth","lm":"Lamentations","ec":"Ecclesiastes","es":"Esther","dn":"Daniel","er":"Ezra","ne":"Nehemiah","ca":"I Chronicles","cb":"II Chronicles"};
// כריכות הפרשות (יחס 2:3): אם יש כריכה מוכנה ב-art/parashot/<מזהה>.jpg|png|webp היא נכנסת כמות שהיא, ואם אין, ציור החומש עם שם הפרשה בעיגול
const PSRC = fs.readFileSync("scripts/build-library.mjs", "utf8").match(/const PARASHOT = (\{[\s\S]*?\n\});/)[1];
const PARASHOT = new Function(`return ${PSRC}`)();
const CHUMASH = { gn: ["bereshit", "בראשית"], ex: ["shemot", "שמות"], lv: ["vayikra", "ויקרא"], nu: ["bamidbar", "במדבר"], dt: ["devarim", "דברים"] };
const ready = {};
for (const [code, list] of Object.entries(PARASHOT)) for (const [id, he] of list) {
  const art = ["jpg", "jpeg", "png", "webp"].map((e) => `art/parashot/${id}.${e}`).find((f) => fs.existsSync(f));
  if (art) { ready[`${code}-${id}`] = art; continue; }
  BOOKS[`p:${code}-${id}`] = [bg(CHUMASH[code][0]), he, "פרשת השבוע", `פרשת ${he}`, `מתוך ספר ${CHUMASH[code][1]}`];
}

const font = fs.readFileSync("public/fonts/frank-ruhl-libre-hebrew-400.woff2").toString("base64");

/** מצייר כריכה אחת. מחזיר PNG */
const draw = (src, ring, top, bottom, mid) =>
  page.evaluate(async ({ src, ring, top, bottom, mid, W, H }) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const cv = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const g = cv.getContext("2d", { willReadFrequently: true });
    const cw = Math.min(img.width, (img.height * W) / H);
    g.imageSmoothingQuality = "high";
    g.drawImage(img, (img.width - cw) / 2, 0, cw, img.height, 0, 0, W, H);
    g.direction = "rtl";
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (ring) {
      // מחיקת השם הישן: כל טור מושלם מהצבע שמעל ומתחת לכתב
      const cx = W / 2, x0 = Math.round(cx - 208), w = 416, y0 = Math.round(H * 0.185), y1 = Math.round(H * 0.375);
      const half = (y) => Math.sqrt(Math.max(0, 218 ** 2 - (y - H * 0.2755) ** 2));
      const d = g.getImageData(x0, y0, w, y1 - y0), a = d.data, h = y1 - y0;
      const avg = (x, r0, r1) => { const s = [0, 0, 0]; let n = 0; for (let r = r0; r < r1; r++) for (let c = Math.max(0, x - 4); c < Math.min(w, x + 5); c++) { const i = (r * w + c) * 4; s[0] += a[i]; s[1] += a[i + 1]; s[2] += a[i + 2]; n++; } return s.map((v) => v / n); };
      // בקצוות דוגמים מתוך העיגול ולא מהטבעת עצמה
      const lim = Math.min(half(y0), half(y1)) - 26, at = (x) => Math.round(Math.max(cx - lim, Math.min(cx + lim, x + x0)) - x0);
      const cols = Array.from({ length: w }, (_, x) => [avg(at(x), 0, 8), avg(at(x), h - 8, h)]);
      for (let x = 0; x < w; x++) for (let r = 0; r < h; r++) {
        if (Math.abs(x + x0 - cx) > half(r + y0) - 6) continue;
        const inside = Math.min(Math.abs(cx - 208 - (x + x0)), half(r + y0) - 6 - Math.abs(x + x0 - cx));
        const k = r / h, n = (Math.random() - 0.5) * 5, i = (r * w + x) * 4, m = Math.min(1, inside / 8);
        for (let c = 0; c < 3; c++) a[i + c] = a[i + c] * (1 - m) + (cols[x][0][c] * (1 - k) + cols[x][1][c] * k + n) * m;
      }
      g.putImageData(d, x0, y0);
      const lines = ring.split(" ");
      let size = lines.length > 1 ? 128 : 176;
      do { size -= 2; g.font = `700 ${size}px F`; } while (Math.max(...lines.map((l) => g.measureText(l).width)) > 366);
      lines.forEach((l, i) => {
        const y = H * 0.279 + (i - (lines.length - 1) / 2) * size * 0.98;
        const gr = g.createLinearGradient(0, y - size * 0.4, 0, y + size * 0.4);
        [[0, "#ffe79a"], [0.35, "#f6c445"], [0.7, "#d9951f"], [1, "#a8650f"]].forEach(([p, c]) => gr.addColorStop(p, c));
        g.shadowColor = "rgba(0,0,0,.75)"; g.shadowBlur = 14; g.shadowOffsetY = 5;
        g.fillStyle = gr; g.fillText(l, W / 2, y);
        g.shadowColor = "transparent"; g.lineWidth = 1.5; g.strokeStyle = "rgba(255,240,190,.45)"; g.strokeText(l, W / 2, y);
      });
    }
    // פסים תחתונים: כל שורה נמתחת מהפיקסל הנקי שלידה, ומעליה הכתב החדש
    const band = (r0, r1, x0, x1, y, text, px, wt) => {
      for (let r = Math.round(r0 * H); r < Math.round(r1 * H); r++) { const p = g.getImageData(Math.round((x0 - 0.03) * W), r, 1, 1).data; g.fillStyle = `rgb(${p[0]},${p[1]},${p[2]})`; g.fillRect(Math.round(x0 * W), r, Math.round((x1 - x0) * W), 1); }
      g.fillStyle = "#4a3020"; g.font = `${wt} ${px}px F`; g.fillText(text, W / 2, y * H);
    };
    if (top) band(0.79, 0.838, 0.22, 0.64, 0.813, top, 42, 700);
    if (mid) band(0.862, 0.915, 0.1, 0.9, 0.886, mid, 50, 700);
    if (bottom) band(0.928, 0.982, 0.14, 0.86, 0.956, bottom, 58, 700);
    return cv.toDataURL("image/png").split(",")[1];
  }, { src, ring, top, bottom, mid, W, H });

fs.mkdirSync(OUT, { recursive: true });
const colors = {};
async function parasha(img, name) {
  await sharp(img).resize(720, 1080, { fit: "cover" }).webp({ quality: 80 }).toFile(`${OUT}/${name}.webp`);
  await sharp(img).resize(320, 480, { fit: "cover" }).webp({ quality: 76 }).toFile(`${OUT}/${name}-s.webp`);
}
await Promise.all(Object.entries(ready).map(([name, file]) => parasha(file, name)));
// "node scripts/gen-covers.mjs parashot": רק כריכות הפרשות המוכנות, כמה שניות ובלי דפדפן
if (process.argv[2] === "parashot") {
  console.log(`${Object.keys(ready).length} כריכות פרשה`);
  process.exit(0);
}
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font});font-weight:300 900}</style><p style="font:700 40px F">אבג</p><p style="font:500 40px F">אבג</p>`);
await page.evaluate(() => Promise.all([document.fonts.load("700 40px F", "אבג"), document.fonts.load("500 40px F", "אבג")]));
let site;
for (const [code, [file, ring = null, top = null, bottom = null, mid = null]] of Object.entries(BOOKS)) {
  const buf = fs.readFileSync(path.join(ROOT, file));
  const png = Buffer.from(await draw(`data:image/${file.endsWith("png") ? "png" : file.endsWith("webp") ? "webp" : "jpeg"};base64,${buf.toString("base64")}`, ring, top, bottom, mid), "base64");
  if (code === "site") site = png;
  if (code.startsWith("p:")) {
    await parasha(png, code.slice(2));
    continue;
  }
  const id = code === "site" ? "site" : `book-${code}`;
  await sharp(png).resize(720, 1016).webp({ quality: 80 }).toFile(`${OUT}/${id}.webp`);
  await sharp(png).resize(300, 423).webp({ quality: 76 }).toFile(`${OUT}/${id}-s.webp`);
  // צבע השדרה: ממוצע החלק העליון של הציור, מוכהה מעט
  const { channels } = await sharp(await sharp(png).extract({ left: 0, top: 120, width: 150, height: 330 }).toBuffer()).stats();
  const m = channels.slice(0, 3).map((x) => x.mean), avg = (m[0] + m[1] + m[2]) / 3;
  const c = m.map((x) => Math.max(12, Math.min(110, Math.round((avg + (x - avg) * 1.6) * 1.35))));
  if (code !== "site") colors[TITLES[code]] = [code, `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`];
}
fs.writeFileSync("src/data/covers.json", JSON.stringify(colors) + "\n");

// אייקונים: העיגול והכתר מכריכת האתר
const sq = await sharp(site).extract({ left: 222, top: 80, width: 560, height: 560 }).resize(512, 512).png().toBuffer();
const mask = (s, r) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${r}"/></svg>`);
const round = await sharp(sq).composite([{ input: mask(512, 104), blend: "dest-in" }]).png().toBuffer();
fs.writeFileSync("public/icon-512.png", await sharp(round).png({ palette: true, quality: 90 }).toBuffer());
for (const [n, s] of [["icon-192", 192], ["icon-48", 48]]) await sharp(round).resize(s, s).png({ palette: true, quality: 90 }).toFile(`public/${n}.png`);
await sharp(sq).resize(180, 180).png({ palette: true, quality: 90 }).toFile("public/apple-touch-icon.png");
await sharp(site).extract({ left: 82, top: 0, width: 840, height: 840 }).resize(512, 512).png({ palette: true, quality: 90 }).toFile("public/icon-maskable-512.png");

await browser.close();
console.log(`${Object.keys(colors).length} כריכות בשני גדלים, 54 פרשות (${Object.keys(ready).length} עם ציור משלהן), כריכת האתר ואייקונים`);
