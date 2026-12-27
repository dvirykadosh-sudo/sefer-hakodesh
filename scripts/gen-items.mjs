// חותך את לוחות הפריטים (art/items, לא בגיט) לציור נפרד לכל פריט ב-public/items. הרצה: node scripts/gen-items.mjs
// הנקודות נמדדו בלוח ברוחב 2000: [שם, שמאל, למעלה, ימין, למטה, אזורים לניקוי מפריט שכן]
import sharp from "sharp";
const S = {
  simanim: [["rubia", 1495, 200, 1900, 540], ["karti", 975, 95, 1462, 632, [975, 95, 1056, 480]], ["silka", 560, 100, 1024, 610, [972, 470, 1024, 610]], ["dates", 120, 195, 540, 530], ["kara", 205, 615, 660, 1040], ["apple-honey", 780, 640, 1290, 1050], ["pomegranate", 1410, 610, 1820, 1040]],
  four: [["etrog", 1465, 290, 1835, 880], ["lulav", 1160, 85, 1300, 1040]],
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
/** פריט שכן שנכנס למסגרת מכוסה בעץ חלק מאותו קרש, בשוליים רכים: [אל x, אל y, רוחב, גובה, מן x, מן y] */
const WOOD = {
  "lamb-chop": [[750, 660, 70, 250, 230, 660], [320, 526, 280, 62, 1262, 584]], steak: [[1600, 540, 130, 60, 1290, 592]],
  sausage: [[1270, 518, 270, 60, 1262, 585], [1270, 552, 270, 60, 1262, 585]], brisket: [[715, 535, 125, 105, 1262, 590], [715, 590, 100, 75, 1262, 590]],
};
const clean = async (all, list) => {
  const put = await Promise.all(list.map(async ([x, y, width, height, left, top]) => {
    const soft = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><filter id="b"><feGaussianBlur stdDeviation="5"/></filter></defs><rect x="11" y="11" width="${width - 22}" height="${height - 22}" rx="8" fill="#fff" filter="url(#b)"/></svg>`);
    return { input: await sharp(await all.clone().extract({ left, top, width, height }).toBuffer()).ensureAlpha().composite([{ input: soft, blend: "dest-in" }]).png().toBuffer(), left: x, top: y };
  }));
  return sharp(await all.clone().composite(put).png().toBuffer());
};
const F = {
  // שלושה הדסים ושתי ערבות, כמניינם במצווה
  four: [["hadas", 1019, 164, 1402, 1012], ["arava", 1414, 134, 1878, 1015]],
  ketoret: [["levona", 115, 170, 665, 505], ["mor", 735, 175, 1265, 500], ["nard", 1325, 150, 1885, 530], ["kane", 730, 620, 1290, 985], ["saffron", 1325, 630, 1895, 985]],
  garments: [["efod", 155, 75, 615, 600], ["choshen", 735, 50, 1265, 625], ["meil", 1375, 70, 1860, 610], ["ktonet", 140, 635, 610, 1065], ["mitznefet", 785, 665, 1265, 1035]],
  vessels: [["menorah", 185, 115, 620, 595], ["golden-altar", 825, 110, 1260, 595], ["shulchan", 1360, 115, 1880, 595], ["chatzotzra", 140, 650, 665, 1035], ["kiyor", 770, 675, 1250, 1040], ["golden-jug", 1480, 645, 1785, 1040]],
  stones1: [["st-odem", 179, 119, 640, 528], ["st-pitda", 777, 122, 1257, 521], ["st-bareket", 1396, 131, 1845, 506], ["st-nofech", 164, 625, 655, 1019], ["st-sapir", 777, 622, 1250, 1034], ["st-yahalom", 1391, 603, 1867, 1027]],
  stones2: [["st-leshem", 156, 119, 655, 536], ["st-shvo", 751, 119, 1280, 528], ["st-achlama", 1372, 104, 1882, 551], ["st-tarshish", 161, 622, 655, 1027], ["st-shoham", 759, 622, 1272, 1027], ["st-yashfe", 1362, 618, 1882, 1023]],
  tools: [["sickle", 119, 101, 699, 558], ["pruning-knife", 732, 104, 1287, 558], ["hammer", 1336, 92, 1882, 551], ["plane", 141, 592, 677, 1042], ["awl", 774, 618, 1257, 1034], ["spindle", 1384, 607, 1860, 1057]],
  build: [["plumb", 160, 115, 655, 520], ["ruler", 740, 115, 1285, 525], ["chisel", 1355, 115, 1865, 530], ["mallet", 155, 605, 645, 1035], ["level", 700, 610, 1310, 1030], ["trowel", 1380, 610, 1865, 1020]],
  shepherd: [["staff", 115, 95, 670, 550], ["waterskin", 755, 95, 1250, 545], ["sling", 1340, 95, 1895, 535], ["shepherd-bag", 110, 620, 675, 1040], ["reed-flute", 765, 615, 1240, 1035], ["oil-horn", 1345, 620, 1870, 1035]],
  pottery: [["amphora", 245, 85, 560, 585], ["flour-jar", 785, 100, 1235, 590], ["cook-pot", 165, 650, 620, 1035], ["flask", 860, 645, 1165, 1040], ["clay-bowl", 1360, 695, 1845, 1030]],
  weave: [["wool", 110, 105, 690, 560], ["spun-wool", 730, 115, 1310, 540], ["shuttle", 1310, 140, 1890, 535], ["tekhelet", 180, 630, 630, 1030], ["argaman", 805, 610, 1225, 1040], ["shani", 1345, 600, 1880, 1035]],
  // הציץ, השקל, צרור הכסף והתפילין של ראש: גיליונות מתוקנים מ-scripts/fix-art.mjs
  "tzitz-fixed": [["tzitz", 1375, 700, 1875, 1000]],
  "coins-fixed": [["shekel", 215, 640, 580, 995]],
  "sack-fixed": [["money-sack", 1340, 590, 1880, 1070]],
  "tefillin-fixed": [["tefillin-head", 1388, 90, 1930, 512]],
  "tefillin-hand": [["tefillin-hand", 70, 90, 612, 512]],
  weights: [["scales", 145, 90, 650, 520], ["stone-weight", 815, 165, 1235, 505], ["bronze-weight", 1445, 200, 1800, 465]],
  music: [["kinor", 215, 100, 545, 595], ["nevel", 835, 85, 1175, 605], ["tof", 1390, 180, 1860, 520], ["chalil", 145, 675, 615, 1030], ["metziltayim", 740, 700, 1265, 1010], ["shofar", 1375, 715, 1860, 1000]],
  scribe: [["scroll", 135, 100, 690, 555], ["ink", 845, 155, 1190, 510], ["reed-pen", 1420, 125, 1815, 515], ["wax-tablet", 135, 615, 675, 1020], ["stylus", 805, 620, 1205, 1020], ["archive-jar", 1445, 590, 1820, 1030]],
  mitzva1: [["chanukiya", 765, 105, 1230, 565], ["dreidel", 1480, 110, 1800, 520], ["havdala-candle", 130, 620, 600, 1035], ["megilla", 710, 650, 1290, 1025], ["tzedaka-box", 1475, 610, 1850, 1030]],
  mitzva2: [["tallit", 65, 100, 690, 570], ["mezuza", 190, 625, 570, 1040], ["kiddush-cup", 820, 610, 1180, 1055], ["spice-box", 1535, 575, 1800, 1055]],
  farm: [["bikkurim", 145, 90, 630, 545], ["winnow-fork", 715, 100, 1290, 550], ["winnow-shovel", 1320, 105, 1885, 550], ["grain-measure", 175, 625, 610, 1040], ["flax", 720, 600, 1285, 1040], ["straw", 1330, 630, 1900, 1045]],
  road: [["saddle", 135, 85, 640, 555], ["saddlebags", 725, 115, 1310, 575], ["walking-stick", 1350, 80, 1885, 565], ["water-jug", 180, 610, 645, 1050], ["sundial", 790, 655, 1240, 1015], ["lidded-basket", 1380, 590, 1885, 1045]],
  smith: [["tongs", 90, 100, 650, 555], ["smith-hammer", 715, 105, 1300, 530], ["anvil", 1345, 110, 1915, 535], ["crucible", 170, 625, 610, 1025], ["bellows", 710, 595, 1315, 1040], ["mould", 1365, 625, 1910, 1030]],
  leather: [["sandals", 110, 115, 690, 540], ["hide", 750, 110, 1315, 530], ["leather-knife", 1335, 120, 1870, 505], ["needle", 755, 620, 1285, 1030], ["purse", 1390, 605, 1880, 1025]],
  herbs: [["ezov", 208, 60, 558, 551], ["laana", 804, 60, 1190, 551], ["pigam", 1391, 67, 1838, 543], ["dudaim", 164, 588, 595, 1071], ["gad", 1414, 588, 1815, 1064]],
  lamps: [["lamp-open", 141, 164, 640, 506]],
  mishkan: [["keresh", 112, 104, 685, 528], ["eden", 751, 104, 1280, 528], ["yated", 1384, 104, 1875, 521], ["izim", 104, 610, 677, 1034], ["colour-threads", 737, 610, 1287, 1034], ["keres", 1362, 632, 1882, 1004]],
  remedy: [["bronze-mortar", 190, 75, 620, 560], ["herb-bundle", 715, 115, 1310, 570], ["oil-bottle", 265, 605, 590, 1040], ["resin", 780, 655, 1260, 1020], ["bandage", 1370, 645, 1860, 1025]],
  press: [["wide-basket", 115, 115, 655, 535], ["thresh-stick", 735, 100, 1280, 520]],
  arms: [["shield", 759, 580, 1243, 1064]],
  arms2: [["sword", 115, 75, 640, 560], ["dagger", 765, 85, 1245, 540], ["axe", 1365, 80, 1885, 545], ["spear", 120, 585, 630, 1065], ["helmet", 1455, 595, 1830, 1065]],
  fishing: [["fish-spear", 766, 82, 1250, 536]],
  fishing2: [["net", 105, 90, 655, 540], ["fish-hook", 1355, 105, 1890, 505], ["bow", 115, 590, 680, 1060], ["quiver", 735, 570, 1270, 1060], ["fish-trap", 1350, 600, 1910, 1050]],
  rope: [["rope", 740, 615, 1290, 1050]],
  coins: [["silver-coin", 225, 640, 600, 1010], ["bronze-coin", 845, 665, 1170, 985]],
  lamps2: [["lamp-round", 730, 135, 1280, 530], ["lamp-bronze", 1315, 110, 1900, 520], ["lamp-four", 130, 610, 665, 1040], ["wick-tongs", 745, 625, 1325, 1020], ["oil-jug", 1465, 580, 1835, 1035]],
  carpenter: [["adze", 95, 80, 655, 550], ["saw", 725, 120, 1345, 510], ["auger", 1405, 85, 1910, 540], ["wood-chisel", 115, 615, 640, 1035], ["marking-gauge", 1375, 645, 1885, 990]],
  herbs2: [["leek", 685, 67, 1317, 588], ["cumin", 119, 580, 677, 1060], ["mint", 751, 580, 1287, 1057], ["mustard", 1369, 580, 1838, 1049]],
  glass: [["glass-jug", 208, 89, 573, 558], ["glass-bowl", 744, 171, 1280, 558], ["glass-vial", 1488, 89, 1793, 554], ["glass-pitcher", 223, 618, 558, 1042], ["glazed-cup", 811, 685, 1205, 1042]],
  hearth: [["flint", 104, 119, 632, 528], ["trivet", 1362, 119, 1890, 521], ["fan", 104, 625, 632, 1019], ["clay-pan", 707, 640, 1302, 997], ["poker", 1339, 625, 1897, 1027]],
  dairywork: [["bucket", 149, 89, 618, 551], ["churn", 677, 74, 1339, 521], ["shears", 1369, 119, 1868, 528]],
  grain: [["bowl-wheat", 141, 60, 714, 580], ["bowl-barley", 744, 60, 1272, 580], ["bowl-lentils", 1302, 97, 1838, 580], ["bowl-broad", 179, 588, 714, 1057], ["bowl-chickpeas", 744, 588, 1272, 1057], ["bowl-millet", 1302, 588, 1838, 1057]],
  basketry: [["covered-basket", 112, 89, 625, 521], ["mat", 714, 119, 1295, 513], ["rope-basket", 1376, 67, 1890, 521], ["sieve", 729, 618, 1295, 1042], ["straw-shoes", 1362, 632, 1905, 1049]],
  metals: [["copper-ore", 126, 112, 655, 536], ["tin", 729, 126, 1287, 528], ["iron-ore", 1362, 112, 1875, 536], ["bronze-ingot", 119, 610, 670, 1019], ["silver-bar", 737, 610, 1287, 1004], ["gold-ore", 1362, 603, 1882, 1012]],
  tanning: [["hide-scraper", 145, 105, 710, 500], ["hide-frame", 1395, 90, 1860, 505], ["tan-bark", 120, 600, 645, 1005], ["leather-cord", 1365, 600, 1900, 1000]],
  armour: [["scale-armour", 125, 95, 640, 560], ["war-belt", 130, 680, 670, 985], ["greaves", 730, 600, 1260, 1055]],
  honeywork: [["hive", 134, 119, 677, 528], ["honeycomb", 1302, 119, 1920, 513], ["honey-jar", 193, 588, 618, 1034], ["beeswax", 781, 662, 1250, 1004], ["honey-dipper", 1347, 670, 1868, 990]],
  games: [["knucklebones", 141, 171, 647, 499], ["game-board", 744, 149, 1280, 499], ["rattle", 164, 647, 618, 990], ["toy-ram", 796, 595, 1228, 997], ["play-stones", 1369, 677, 1875, 975]],
  seals: [["seal-stamp", 1421, 104, 1830, 499], ["clay-seal", 1414, 625, 1823, 1012]],
  chariot: [["bit", 112, 134, 692, 506], ["linchpin", 774, 134, 1265, 499], ["bridle", 1354, 126, 1897, 506], ["whip", 1317, 595, 1897, 1019]],
  ship: [["stone-anchor", 186, 82, 603, 551], ["oar", 699, 89, 1295, 565], ["ship-rope", 1354, 119, 1897, 551], ["sounding-weight", 126, 625, 655, 1042]],
  milling: [["quern", 104, 156, 699, 543], ["millstones", 774, 112, 1272, 543], ["flour-sieve", 126, 618, 647, 1034], ["dough-trough", 677, 625, 1339, 1004]],
  vanity: [["mirror", 149, 104, 677, 536], ["kohl-tube", 766, 134, 1257, 513], ["comb", 1332, 119, 1853, 521], ["alabaster", 246, 603, 588, 1027]],
  jewels: [["gold-ring", 208, 141, 565, 499], ["necklace", 714, 97, 1287, 543], ["bracelet", 1362, 156, 1882, 484], ["earrings", 126, 655, 655, 1012]],
  // בלוח seals לא נעשה שימוש בחרפושיות המצריות ובגליל שיש בו דמויות
  stoneware: [["stone-mug", 185, 130, 635, 520], ["stone-bowl", 755, 160, 1260, 530], ["stone-vial", 1485, 110, 1790, 520], ["stone-jar", 825, 615, 1235, 1020], ["stone-spout", 1350, 705, 1860, 1005]],
  fleece: [["fleece", 1320, 630, 1930, 1045]],
  winery: [["wineskin", 750, 100, 1265, 550], ["wine-strainer", 1395, 110, 1860, 520], ["clay-goblet", 845, 645, 1215, 1035], ["vine-clusters", 1315, 615, 1900, 1055]],
  bakery: [["flour-scoop", 1385, 130, 1900, 495], ["bread-stamp", 1430, 630, 1845, 995]],
  bricks: [["brick-frame", 105, 125, 720, 530], ["mud-brick", 745, 140, 1330, 530]],
  vineyard: [["grape-basket", 735, 90, 1290, 575], ["boundary-stone", 1445, 145, 1845, 545], ["measure-line", 1385, 675, 1880, 1015]],
  olivepress: [["crush-stone", 165, 105, 630, 545], ["press-basket", 735, 130, 1300, 540], ["press-weight", 1410, 100, 1870, 545], ["oil-basin", 115, 640, 650, 1035], ["olive-basket", 720, 600, 1285, 1045]],
  dyes: [["puah", 105, 105, 705, 560], ["istis", 705, 90, 1340, 560], ["karmil", 1390, 140, 1890, 520], ["murex", 165, 600, 620, 1030], ["pomegranate-peel", 730, 615, 1300, 1040], ["ochre", 1370, 625, 1870, 1035]],
  stonework: [["capital", 115, 115, 640, 550], ["ashlar", 735, 130, 1270, 535], ["carved-stone", 1330, 185, 1910, 480], ["trough", 95, 635, 675, 1020], ["column-base", 730, 640, 1270, 1015]],
  bonework: [["bone-pin", 150, 120, 645, 555], ["horn-flask", 810, 110, 1260, 570], ["bone-needles", 1360, 130, 1865, 545], ["bone-spoon", 155, 625, 625, 1005], ["ivory-plaque", 1390, 670, 1850, 980]],
  bonework2: [["ivory-box", 171, 625, 640, 1012]],
  journey: [["fig-string", 1385, 100, 1865, 545]],
  spinning: [["distaff", 735, 95, 1265, 545], ["whorls", 750, 645, 1245, 1015]],
  ropework: [["net-bag", 97, 580, 685, 1057], ["braided-rope", 1332, 610, 1920, 1042]],
  woodware: [["wood-bowl", 134, 126, 692, 543], ["wood-jar", 804, 104, 1198, 543], ["wood-ladle", 1310, 119, 1882, 543], ["wood-plate", 112, 647, 722, 1019], ["wood-tub", 826, 610, 1183, 1027]],
  censer: [["incense-burner", 156, 97, 625, 536]],
  citygate: [["sceptre", 112, 97, 647, 551], ["bronze-key", 141, 618, 625, 1034], ["sealed-deed", 1347, 625, 1897, 1027]],
  packs: [["woven-sack", 1369, 580, 1882, 1064]],
  music2: [["horse-bells", 1375, 630, 1865, 1030]],
  writing2: [["papyrus", 110, 595, 685, 1035]],
  smith3: [["tuyere", 119, 632, 670, 1004]],
  nets3: [["net-weights", 1347, 112, 1853, 506], ["net-needle", 751, 595, 1257, 1034]],
  // בלוח herbs לא נעשה שימוש באלוורה: אינה ה״אהלות״ שבמקרא
  kitchen: [["clay-jug", 182, 116, 625, 577], ["kettle", 732, 104, 1265, 580], ["mortar", 1391, 116, 1845, 580], ["brass-bowl", 152, 685, 662, 1034], ["clay-lamp", 744, 677, 1287, 1027], ["wood-spoon", 1362, 632, 1860, 1034]],
  spice: [["honey", 850, 125, 1270, 590], ["cinnamon", 750, 650, 1270, 1020]],
  dried: [["chestnuts", 130, 155, 665, 530], ["coconut", 785, 95, 1240, 565], ["carob", 1340, 120, 1870, 545], ["mulberry", 125, 655, 660, 1010], ["dried-apricot", 760, 665, 1275, 1015], ["prunes", 1375, 650, 1880, 1015]],
  nuts2: [["pecan", 115, 160, 680, 525], ["cashew", 735, 160, 1285, 515], ["hazelnut", 1330, 160, 1885, 510], ["macadamia", 130, 635, 675, 985], ["brazil-nut", 730, 640, 1285, 985], ["pine-nuts", 1325, 670, 1875, 975]],
  fruit3: [["mango", 90, 100, 660, 545], ["avocado", 745, 90, 1280, 555], ["lychee", 1385, 125, 1890, 525], ["kiwi", 100, 640, 650, 1035], ["persimmon", 725, 620, 1295, 1060], ["quince", 1360, 585, 1920, 1060]],
  fruit2: [["peach", 140, 100, 620, 555], ["nectarine", 800, 120, 1225, 550], ["plum", 1410, 100, 1800, 545], ["apricot", 205, 610, 615, 1045], ["cherry", 805, 595, 1220, 1035], ["loquat", 1365, 620, 1860, 1040]],
  fruit1: [["grapefruit", 90, 80, 670, 565], ["pomelo", 715, 70, 1305, 570], ["carambola", 1335, 120, 1920, 545], ["guava", 95, 585, 665, 1050], ["annona", 715, 585, 1300, 1050], ["pitanga", 1355, 605, 1915, 1045]],
  grainbowls: [["boiled-wheat", 165, 95, 695, 580], ["boiled-rice", 735, 95, 1265, 580], ["quinoa", 1305, 95, 1840, 580], ["buckwheat", 165, 590, 700, 1070], ["cornflakes", 735, 590, 1270, 1070], ["granola", 1305, 590, 1845, 1070]],
  graindish: [["kugel", 115, 100, 630, 560], ["ravioli", 750, 100, 1265, 560], ["gnocchi", 1385, 100, 1900, 560], ["pearl-barley", 115, 615, 630, 1070], ["bulgur", 750, 615, 1265, 1070], ["freekeh", 1385, 615, 1900, 1070]],
  dough: [["blintzes", 100, 115, 690, 540], ["fritters", 720, 115, 1300, 540], ["malawach", 1330, 120, 1915, 540], ["jachnun", 100, 615, 690, 1035], ["kubbeh", 720, 605, 1300, 1035], ["pizza", 1320, 610, 1925, 1035]],
  pastry: [["rugelach", 130, 145, 685, 520], ["yeast-cake", 735, 115, 1295, 555], ["waffle", 1315, 140, 1895, 540], ["belgian-waffle", 120, 615, 695, 1015], ["krembo", 1420, 590, 1830, 1015]],
  bread2: [["bun", 135, 130, 635, 540], ["baguette", 680, 120, 1340, 550], ["whole-wheat", 1360, 120, 1900, 545], ["spelt-bread", 110, 615, 680, 1035], ["sweet-bun", 725, 625, 1310, 1035], ["croutons", 1345, 650, 1890, 1020]],
  sweets: [["chocolate", 130, 140, 690, 530], ["candy", 785, 160, 1245, 520], ["gum", 1370, 175, 1850, 515], ["marshmallow", 155, 605, 665, 1010], ["halva", 765, 625, 1255, 1005], ["energy-bar", 1330, 625, 1900, 1010]],
  drinks3: [["carrot-juice", 225, 100, 625, 535], ["soy-milk", 820, 100, 1285, 565], ["almond-milk", 1420, 100, 1870, 565], ["sachlab", 225, 595, 625, 1035], ["cocoa", 810, 590, 1285, 1035], ["chicken-soup", 1355, 630, 1845, 1035]],
  drinks2: [["beer", 245, 85, 645, 550], ["cola", 835, 85, 1230, 550], ["soda", 1420, 85, 1800, 550], ["lemonade", 245, 585, 645, 1050], ["apple-juice", 835, 585, 1230, 1050], ["tomato-juice", 1420, 585, 1800, 1050]],
  cornpickle: [["corn", 85, 80, 700, 575], ["popcorn", 715, 130, 1300, 530], ["fries", 1325, 135, 1920, 530], ["mushrooms", 120, 635, 680, 1030], ["sauerkraut", 745, 615, 1255, 1050], ["pickles", 1345, 630, 1905, 1030]],
  seeds: [["lupin", 145, 95, 690, 565], ["edamame", 740, 95, 1290, 565], ["peanuts", 1340, 95, 1890, 565], ["sunflower-seeds", 145, 595, 690, 1065], ["pumpkin-seeds", 740, 595, 1290, 1065], ["sesame", 1340, 595, 1890, 1065]],
  veg2: [["spinach", 120, 95, 680, 580], ["chard", 725, 80, 1310, 580], ["arugula", 1360, 85, 1900, 580], ["napa-cabbage", 125, 580, 665, 1060], ["sprouts", 735, 660, 1270, 1035], ["green-beans", 1345, 635, 1885, 1040]],
  veg1: [["fennel", 150, 65, 600, 560], ["celery", 730, 70, 1305, 570], ["leeks", 1315, 75, 1910, 570], ["artichoke", 135, 620, 610, 1045], ["asparagus", 725, 605, 1280, 1050], ["okra", 1340, 640, 1905, 1040]],
  roots: [["beet", 110, 65, 690, 570], ["radish", 700, 70, 1345, 570], ["small-radish", 1350, 95, 1875, 585], ["turnip", 120, 600, 625, 1045], ["kohlrabi", 810, 568, 1260, 1065], ["sweet-potato", 1350, 650, 1880, 1040]],
  berries: [["raspberries", 150, 145, 640, 500], ["blueberries", 750, 145, 1270, 500], ["fruit-salad", 1385, 135, 1855, 515], ["jam", 215, 605, 600, 1015], ["silan", 845, 605, 1220, 1015], ["sorbet", 1405, 585, 1840, 1020]],
  groundfruit: [["watermelon", 125, 90, 665, 525], ["melon", 750, 95, 1270, 525], ["banana", 1380, 90, 1880, 525], ["pineapple", 240, 550, 555, 1050], ["strawberry", 735, 660, 1265, 1025], ["papaya", 1375, 605, 1880, 1050]],
  desserts: [["ice-cream", 215, 75, 625, 580], ["popsicle", 825, 110, 1190, 575], ["pudding", 1400, 135, 1820, 580], ["jelly", 180, 690, 665, 1030], ["cottage", 790, 675, 1225, 1025], ["tofu", 1355, 675, 1850, 1030]],
  cooked2: [["meatballs", 110, 125, 690, 545], ["schnitzel", 725, 130, 1290, 535], ["falafel", 1345, 120, 1880, 535], ["hummus", 125, 575, 725, 1030], ["tahini", 755, 605, 1255, 1030], ["veg-soup", 1345, 595, 1885, 1035]],
  fish2: [["tuna", 85, 105, 705, 530], ["salmon", 710, 110, 1320, 530], ["gefilte", 1345, 140, 1915, 530], ["sushi", 100, 630, 675, 1015], ["egg-salad", 755, 610, 1250, 1020], ["lead", 1380, 630, 1885, 1010]],
  garments2: [["avnet", 725, 100, 1290, 625], ["migbaat", 155, 655, 605, 1030], ["machta", 715, 645, 1295, 1040], ["mizrak", 1345, 710, 1895, 1045]],
  "biscuit-trousers": [["biscuit", 1080, 350, 1880, 800]],
  "trousers-fixed": [["trousers", 125, 170, 940, 965]], // scripts/fix-trousers.mjs
  // על קרש עץ: הפריט נשאר על הקרש, בפינות מעוגלות
  meat: [["roast", "board", 262, 165, 760, 572], ["chicken", "board", 785, 180, 1240, 548], ["steak", "board", 1250, 185, 1735, 572], ["lamb-chop", "board", 290, 556, 808, 912], ["brisket", "board", 745, 560, 1240, 925], ["sausage", "board", 1246, 545, 1715, 905]],
  eggfish: [["fried-egg", 755, 145, 1250, 560], ["boiled-egg", 1395, 155, 1835, 540], ["fish", 90, 665, 710, 955], ["fish-fillet", 755, 655, 1280, 995], ["sardines", 1330, 655, 1915, 965]],
  dairy: [["yogurt", 775, 170, 1265, 565], ["cheese", 1380, 165, 1820, 550], ["camembert", 220, 645, 690, 1000], ["butter", 745, 640, 1290, 1000], ["cream", 1370, 610, 1815, 1010]],
  drinks: [["water", 280, 120, 640, 535], ["tea", 765, 150, 1260, 525], ["coffee", 1390, 140, 1815, 520], ["orange-juice", 285, 610, 650, 1025], ["milk", 850, 610, 1220, 1025]],
  legumes: [["chickpeas", 190, 95, 640, 525], ["lentils", 785, 95, 1225, 520], ["kidney-beans", 1375, 95, 1815, 520], ["peas", 190, 610, 630, 1030], ["fava", 785, 610, 1225, 1030], ["soybeans", 1380, 610, 1815, 1030]],
  vegb: [["zucchini", 130, 90, 665, 525], ["eggplant", 760, 80, 1255, 525], ["pepper", 1430, 80, 1835, 525], ["cabbage", 150, 590, 640, 1040], ["cauliflower", 730, 580, 1290, 1050], ["broccoli", 1375, 595, 1865, 1045]],
  vega: [["potato", 95, 350, 420, 790], ["tomato", 420, 390, 765, 750], ["cucumber", 780, 280, 1010, 840], ["carrot", 1035, 245, 1240, 900], ["onion", 1255, 365, 1610, 770], ["garlic", 1610, 385, 1915, 745]],
  nuts: [["almonds", 685, 430, 1000, 725], ["walnuts", 1005, 430, 1325, 725], ["pistachio", 1335, 465, 1630, 725]],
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
  for (const [name, ...v] of list) {
    const board = v[0] === "board", a = board ? v.slice(1) : v, box = typeof a[0] === "number", s = a[0], round = !box && typeof s[0] === "number";
    const [l, t, r, b] = box ? a : round ? [s[0] - s[2], s[1] - s[3], s[0] + s[2], s[1] + s[3]] : [Math.min(...s.map((p) => p[0])), Math.min(...s.map((p) => p[1])), Math.max(...s.map((p) => p[0])), Math.max(...s.map((p) => p[1]))];
    const w = r - l, h = b - t, from = WOOD[name] ? await clean(all, WOOD[name]) : all, data = await from.clone().extract({ left: l, top: t, width: w, height: h }).removeAlpha().raw().toBuffer();
    const shape = board ? `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="34" fill="#fff"/>` : round ? `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 2}" ry="${h / 2 - 2}" fill="#fff"/>` : box ? "" : s.length > 14 ? smooth(s.map((p) => [p[0] - l, p[1] - t])) : `<polygon points="${s.map((p) => `${p[0] - l},${p[1] - t}`).join(" ")}" fill="#fff"/>`;
    const mask = box && !board ? null : await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/>${shape}</svg>`)).blur(1.6).removeAlpha().extractChannel(0).raw().toBuffer();
    const at = (x, y) => [...data.subarray((y * w + x) * 3, (y * w + x) * 3 + 3)], corner = [at(2, 2), at(w - 3, 2), at(2, h - 3), at(w - 3, h - 3)].sort((p, q) => q[0] + q[1] + q[2] - p[0] - p[1] - p[2])[0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, m = mask ? mask[k] / 255 : Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / 14);
      for (let c = 0; c < 3; c++) data[k * 3 + c] = Math.round((mask ? data[k * 3 + c] : Math.min(255, data[k * 3 + c] * (BG[c] / corner[c]))) * m + BG[c] * (1 - m));
    }
    const f = (T - 44) / Math.max(w, h), img = await sharp(data, { raw: { width: w, height: h, channels: 3 } }).resize(Math.round(w * f), Math.round(h * f)).png().toBuffer();
    await sharp({ create: { width: T, height: T, channels: 3, background: { r: BG[0], g: BG[1], b: BG[2] } } }).composite([{ input: img }]).webp({ quality: 80, effort: 6 }).toFile(`public/items/${name}.webp`);
  }
}
