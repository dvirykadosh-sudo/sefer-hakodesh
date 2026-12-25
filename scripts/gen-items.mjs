// חותך את לוחות הפריטים (art/items, לא בגיט) לציור נפרד לכל פריט ב-public/items. הרצה: node scripts/gen-items.mjs
// הנקודות נמדדו בלוח ברוחב 2000: [שם, שמאל, למעלה, ימין, למטה, אזורים לניקוי מפריט שכן]
import sharp from "sharp";
const S = {
  simanim: [["rubia", 1495, 200, 1900, 540], ["karti", 975, 95, 1462, 632, [975, 95, 1056, 480]], ["silka", 560, 100, 1024, 610, [972, 470, 1024, 610]], ["dates", 120, 195, 540, 530], ["kara", 205, 615, 660, 1040], ["apple-honey", 780, 640, 1290, 1050], ["pomegranate", 1410, 610, 1820, 1040]],
  four: [["etrog", 1465, 290, 1835, 880], ["lulav", 1160, 85, 1300, 1040], ["hadas", 605, 145, 1022, 1025], ["arava", 155, 145, 535, 1020]],
  seven: [["wheat", 1436, 95, 1905, 602, [1436, 95, 1470, 440]], ["barley", 1026, 95, 1458, 602, [1432, 440, 1458, 602]], ["grapes", 590, 125, 995, 600], ["figs", 115, 190, 560, 550], ["olives", 760, 640, 1250, 1035]],
  seder: [["zeroa", 1295, 180, 1865, 530], ["egg", 845, 190, 1195, 510], ["lettuce", 195, 135, 745, 590], ["charoset", 1380, 625, 1810, 985], ["karpas", 745, 580, 1290, 1000], ["horseradish", 200, 625, 725, 990]],
};
const T = 480, BG = [250, 245, 232];
for (const [sheet, list] of Object.entries(S)) {
  const all = await sharp(await sharp(`art/items/${sheet}.jpg`).resize(2000).toBuffer());
  for (const [name, l, t, r, b, wipe] of list) {
    const w = r - l, h = b - t, { data } = await all.clone().extract({ left: l, top: t, width: w, height: h }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    // צבע הרקע של הלוח: הפינה הבהירה ביותר
    const corner = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]].map(([x, y]) => [...data.subarray((y * w + x) * 3, (y * w + x) * 3 + 3)]).sort((a, c) => c[0] + c[1] + c[2] - a[0] - a[1] - a[2])[0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 3, edge = Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / 14);
      const out = wipe && x + l >= wipe[0] && x + l <= wipe[2] && y + t >= wipe[1] && y + t <= wipe[3] ? 0 : edge;
      let px = [0, 1, 2].map((c) => Math.min(255, data[k + c] * (BG[c] / corner[c])));
      // לולב כשר הוא ירוק ולא יבש
      if (name === "lulav") { const d = Math.min(1, Math.max(0, (BG[0] - px[0] + BG[2] - px[2]) / 60)); px = px.map((v, c) => v * (1 - d) + v * [0.62, 0.92, 0.72][c] * d); }
      for (let c = 0; c < 3; c++) data[k + c] = Math.round(px[c] * out + BG[c] * (1 - out));
    }
    const f = (T - 44) / Math.max(w, h), img = await sharp(data, { raw: { width: w, height: h, channels: 3 } }).resize(Math.round(w * f), Math.round(h * f)).png().toBuffer();
    await sharp({ create: { width: T, height: T, channels: 3, background: { r: BG[0], g: BG[1], b: BG[2] } } }).composite([{ input: img }]).webp({ quality: 80, effort: 6 }).toFile(`public/items/${name}.webp`);
  }
}

// מאכלים לדף הברכות (art/foods). בלוחות על קרש עץ הפריט נגזר לפי צורתו: אליפסה [x, y, rx, ry] או מצולע
// צורה עגולה: עקומה דרך אמצעי הצלעות
const mid = (a, b) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
const smooth = (p) => `<path fill="#fff" d="M${mid(p.at(-1), p[0])}${p.map((q, i) => `Q${q[0]} ${q[1]} ${mid(q, p[(i + 1) % p.length])}`).join("")}Z"/>`;
const F = {
  tree: [["apple", 725, 395, 1022, 740], ["pear", 1045, 350, 1303, 742], ["orange", 1305, 400, 1632, 740], ["clementine", 1645, 440, 1940, 740]],
  vine: [["wine", 300, 130, 665, 592], ["grape-juice", 865, 165, 1222, 582], ["raisins", 222, 728, 648, 988]],
  cooked: [["pasta", [539, 334, 194, 191]], ["couscous", [1000, 332, 194, 191]], ["ptitim", [1460, 336, 196, 193]], ["oatmeal", [539, 763, 196, 194]], ["semolina", [998, 764, 195, 195]], ["noodles", [1460, 763, 196, 194]]],
  baked: [
    ["cake", [[403, 250], [425, 205], [480, 170], [560, 156], [640, 170], [700, 215], [718, 260], [735, 330], [725, 385], [690, 430], [620, 465], [540, 474], [470, 462], [420, 425], [402, 360]]],
    ["cookie", [1004, 356, 176, 133]], ["cracker", [[1455, 223], [1620, 335], [1410, 511], [1237, 383]]], ["donut", [525, 690, 185, 165]], ["pancakes", [1001, 706, 188, 168]],
    ["burekas", [[1545, 494], [1588, 492], [1600, 545], [1632, 660], [1657, 745], [1663, 785], [1560, 812], [1440, 850], [1285, 868], [1248, 848], [1260, 810], [1350, 700], [1440, 590], [1510, 510]]],
  ],
  bread: [
    ["loaf", [[222, 400], [240, 350], [290, 290], [370, 220], [450, 170], [530, 148], [590, 152], [640, 180], [675, 225], [687, 285], [680, 340], [650, 400], [590, 455], [510, 510], [430, 548], [370, 557], [310, 540], [260, 505], [232, 455]]],
    ["challah", [[726, 405], [732, 345], [760, 315], [805, 295], [815, 262], [850, 235], [920, 222], [940, 190], [985, 170], [1045, 166], [1085, 147], [1140, 146], [1225, 158], [1245, 190], [1275, 215], [1277, 255], [1262, 285], [1265, 320], [1240, 352], [1205, 365], [1190, 395], [1150, 425], [1100, 430], [1080, 460], [1030, 480], [975, 480], [950, 505], [900, 512], [860, 510], [820, 517], [780, 500], [750, 470], [735, 440]]],
    ["pita", [1541, 340, 195, 186]], ["matza-round", [1004, 762, 222, 217]], ["matza", [[1357, 563], [1740, 612], [1698, 973], [1312, 921]]],
  ],
};
for (const [sheet, list] of Object.entries(F)) {
  const all = sharp(await sharp(`art/foods/${sheet}.jpg`).resize(2000).toBuffer());
  for (const [name, ...a] of list) {
    const box = typeof a[0] === "number", s = a[0], round = !box && typeof s[0] === "number";
    const [l, t, r, b] = box ? a : round ? [s[0] - s[2], s[1] - s[3], s[0] + s[2], s[1] + s[3]] : [Math.min(...s.map((p) => p[0])), Math.min(...s.map((p) => p[1])), Math.max(...s.map((p) => p[0])), Math.max(...s.map((p) => p[1]))];
    const w = r - l, h = b - t, data = await all.clone().extract({ left: l, top: t, width: w, height: h }).removeAlpha().raw().toBuffer();
    const shape = round ? `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 2}" ry="${h / 2 - 2}" fill="#fff"/>` : box ? "" : s.length > 14 ? smooth(s.map((p) => [p[0] - l, p[1] - t])) : `<polygon points="${s.map((p) => `${p[0] - l},${p[1] - t}`).join(" ")}" fill="#fff"/>`;
    const mask = box ? null : await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/>${shape}</svg>`)).blur(1.6).removeAlpha().extractChannel(0).raw().toBuffer();
    const at = (x, y) => [...data.subarray((y * w + x) * 3, (y * w + x) * 3 + 3)], corner = [at(2, 2), at(w - 3, 2), at(2, h - 3), at(w - 3, h - 3)].sort((p, q) => q[0] + q[1] + q[2] - p[0] - p[1] - p[2])[0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, m = mask ? mask[k] / 255 : Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / 14);
      for (let c = 0; c < 3; c++) data[k * 3 + c] = Math.round((mask ? data[k * 3 + c] : Math.min(255, data[k * 3 + c] * (BG[c] / corner[c]))) * m + BG[c] * (1 - m));
    }
    const f = (T - 44) / Math.max(w, h), img = await sharp(data, { raw: { width: w, height: h, channels: 3 } }).resize(Math.round(w * f), Math.round(h * f)).png().toBuffer();
    await sharp({ create: { width: T, height: T, channels: 3, background: { r: BG[0], g: BG[1], b: BG[2] } } }).composite([{ input: img }]).webp({ quality: 80, effort: 6 }).toFile(`public/items/${name}.webp`);
  }
}
