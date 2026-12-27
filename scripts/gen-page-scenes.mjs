// בונה את public/scenes מציורי המקור שב-art/scenes (לא בגיט). הרצה: node scripts/gen-page-scenes.mjs
// נוף ירושלים: רק השמיים, החומה ועצי הזית. קו החיתוך עובר בראש החומה, וכל מה שמעליה מוסר.
import sharp from "sharp";
import { statSync } from "node:fs";
const A = "art/scenes/", O = "public/scenes/";
const FILE = { path: "path.png", "shabbat-window": "shabbat-window2.jpg", "library-shelf": "shelf.jpg", gate: "gate-open.jpg", brook: "brook5.jpg", "p-vaera": "p-vaera2.jpg", "p-terumah": "p-terumah2.jpg", storm: "storm2.jpg", "p-ki-tetze": "p-ki-tetze2.jpg", harp: "harp2.jpg", almond: "almond2.jpg", kabbalat: "kabbalat2.jpg", asara: "asara2.jpg", "jerusalem-day": "jerusalem-day2.jpg", selichot: "selichot2.jpg", "simchat-torah": "simchat-torah2.jpg", "yom-kippur": "yom-kippur2.jpg", harvest: "harvest2.jpg", eicha: "eicha2.jpg", "candle-alley": "candle-alley2.jpg", "rose-garden": "rose-garden2.jpg", "sunrise-scroll": "sunrise-scroll2.jpg" };
const src = (n) => A + (FILE[n] ?? `${n}.jpg`);
const save = async (img, name, q = 74) => {
  await img.webp({ quality: q, effort: 6, alphaQuality: 85 }).toFile(O + name + ".webp");
  console.log(name, Math.round(statSync(O + name + ".webp").size / 1024) + "KB");
};
/** קנה מידה אחיד: כל נקודות החיתוך נמדדו בציור ברוחב הזה */
const BASE = { "gate-open": 1500, "gate-closed": 1500, klaf: 1932, leather: 1932, path: 1344 };
const at = async (file) => sharp(await sharp(file).resize(BASE[file.replace(/^.*\/|\.\w+$/g, "")] ?? 2000).toBuffer());
const W = 1478, TOP = 600, H = 525;
/** ראש החומה בנקודות מהציור */
const TOPLINE = [[0, 650], [104, 650], [106, 636], [156, 636], [158, 652], [202, 654], [204, 640], [264, 640], [266, 664], [464, 678], [466, 664], [543, 664], [545, 684], [834, 701], [836, 678], [945, 678], [947, 704], [1155, 717], [1478, 688]];
let d = `M0 ${H}`;
for (let i = 0; i < TOPLINE.length; i++) {
  const [x, y] = TOPLINE[i], [nx, ny] = TOPLINE[i + 1] ?? [];
  d += `L${x} ${y - TOP}`;
  if (!nx || nx - x < 40) continue;
  // שיני החומה
  for (let c = x + 9; c + 9 < nx; c += 18) {
    const yy = y + ((ny - y) * (c - x)) / (nx - x) - TOP;
    d += `L${c} ${yy.toFixed(1)}v7h9v-7`;
  }
}
d += `L${W} ${H}Z`;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${d}" fill="#fff"/></svg>`);
for (const p of ["dawn", "day", "dusk", "night"]) {
  await save((await at(`${A}jer-${p}.jpg`)).extract({ left: 0, top: 6, width: 2000, height: 424 }).resize(1600), `sky-${p}`, 60);
  const cut = await (await at(`${A}jer-${p}.jpg`)).extract({ left: 0, top: TOP, width: W, height: H }).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  await save(sharp(cut), `wall-${p}`, 66);
}
for (const n of ["library", "shabbat", "desk", "zeraim", "nashim", "nezikin", "kodashim", "taharot", "beit-midrash", "two-ways", "path", "kotel", "sinai", "sukkah", "seder", "tishrei", "species", "spring", "light-book", "noach", "garden", "ladder", "sea", "basket", "tents", "bedtime", "land", "pasture", "study-room", "olive", "babylon", "tzfat", "chanukah", "purim", "lag-baomer", "havdalah", "vineyard", "alley", "shabbat-window", "library-shelf", "storm", "walls", "carmel", "brook", "jericho", "scroll-window", "p-lech-lecha", "p-vayera", "p-chayei-sara", "p-toldot", "p-vayishlach", "p-vayeshev", "p-miketz", "p-vayigash", "p-vayechi", "p-vaera", "p-tazria", "p-metzora", "p-acharei-mot", "p-kedoshim", "p-behar", "p-bechukotai", "p-naso", "p-behaalotcha", "p-shelach", "p-korach", "p-chukat", "p-balak", "p-pinchas", "p-matot", "p-masei", "p-devarim", "p-vaetchanan", "p-ekev", "p-reeh", "p-bo", "p-mishpatim", "p-terumah", "p-tetzaveh", "p-ki-tisa", "p-vayakhel", "p-pekudei", "p-vayikra", "p-emor", "p-tzav", "p-shemini", "p-shoftim", "p-ki-tetze", "p-ki-tavo", "p-nitzavim", "p-vayelech", "p-haazinu", "p-vezot-haberacha", "torches", "lions", "harp", "fire-chariot", "almond", "green-valley", "lilies", "first-rain", "tekoa", "red-cliffs", "vine-fig", "nineveh", "watchtower", "candle-alley", "foundations", "zechariah", "sunrise-scroll", "psalms", "golden-apples", "new-branch", "rose-garden", "harvest", "eicha", "rivers-sea", "shushan", "levites", "heichal", "dawn-window", "tallit", "nightfall", "bread-table", "kabbalat", "mishloach", "tu-bishvat", "asara", "simchat-torah", "yom-kippur", "selichot", "moon-alley", "shabbat-shul", "new-moon", "elul-shofar", "broken-wall", "jerusalem-day", "timbrels", "chametz"]) {
  await save(sharp(src(n)).resize(1600, null, { withoutEnlargement: true }), n, 70);
  await save(sharp(src(n)).resize(800), `${n}-s`, 68);
}
// בית הכנסת: מעל הכתר צויר עיטור בצורת צלב, והוא מכוסה באבן שלידו
const SY = `${A}synagogue2.jpg`, FW = 30, FH = 25;
const feather = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${FH}"><defs><filter id="b"><feGaussianBlur stdDeviation="1.6"/></filter></defs><rect x="4" y="3" width="${FW - 8}" height="${FH - 5}" rx="3" fill="#fff" filter="url(#b)"/></svg>`);
const stone = await sharp(SY).extract({ left: 562, top: 34, width: FW, height: FH }).ensureAlpha().composite([{ input: feather, blend: "dest-in" }]).png().toBuffer();
const shul = await sharp(SY).composite([{ input: stone, left: 525, top: 34 }]).png().toBuffer();
await save(sharp(shul), "synagogue", 74);
await save(sharp(shul).resize(800), "synagogue-s", 70);
// הבדלה: מגדל באופק שנראה כמו צריח מכוסה בשמיים ובבתים שלידו
const HV = `${A}havdalah.jpg`, TW = 28, TH = 50;
const soft = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}"><defs><filter id="b"><feGaussianBlur stdDeviation="1.8"/></filter></defs><rect x="4" y="4" width="${TW - 8}" height="${TH - 8}" rx="3" fill="#fff" filter="url(#b)"/></svg>`);
const sky = await sharp(HV).extract({ left: 816, top: 177, width: TW, height: TH }).ensureAlpha().composite([{ input: soft, blend: "dest-in" }]).png().toBuffer();
const hav = await sharp(HV).composite([{ input: sky, left: 843, top: 177 }]).png().toBuffer();
await save(sharp(hav), "havdalah", 74);
await save(sharp(hav).resize(800), "havdalah-s", 70);
// חמש ארצות בדף החכמים
for (const [n, f] of [["israel", "tzfat"], ["babylon", "babylon"], ["spain", "spain"], ["africa", "morocco"], ["ashkenaz", "ashkenaz2"]]) await save(sharp(`${A}${f}.jpg`).resize(480, 320, { fit: "cover" }), `land-${n}`, 72);
await sharp(`${A}phone-night2.jpg`).jpeg({ quality: 86 }).toFile(`${O}phone-night.jpg`);
for (const [s, w] of [["", 1500], ["-s", 800]]) await save((await at(`${A}gate-open.jpg`)).extract({ left: 0, top: 500, width: 1500, height: 900 }).resize(w), `gate${s}`, 62);
await save((await at(`${A}klaf.jpg`)).extract({ left: 260, top: 420, width: 1200, height: 1200 }).resize(900), "klaf", 60);
await save((await at(`${A}leather.jpg`)).extract({ left: 120, top: 200, width: 1500, height: 1500 }).resize(900), "leather", 60);
// חלונות הקשת בדף הבית
const door = async (src, left, top, width, height, name) => save((await at(src)).extract({ left, top, width, height }).resize(300, 400), `door-${name}`, 74);
await door(`${A}jer-dawn.jpg`, 750, 668, 260, 347, "siddur").catch(console.log);
await door(`${A}shabbat.jpg`, 600, 340, 588, 784, "dvar");
await door(`${A}library.jpg`, 960, 130, 660, 880, "teach");
await door(`${A}desk.jpg`, 60, 60, 540, 720, "week");
await door(`${A}path.png`, 500, 150, 440, 586, "start");
await door("../../app/art/parashot/noach.jpg", 640, 1290, 810, 1075, "kids");
