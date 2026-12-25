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
