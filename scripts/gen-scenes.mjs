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
  ring: { from: B("daniel"), T: 1110, poly: v(0, 0, [[175, 300], [180, 262], [192, 240], [225, 228], [280, 198], [335, 150], [350, 140], [372, 130], [384, 138], [382, 158], [372, 165], [385, 185], [430, 190], [510, 208], [512, 190], [508, 178], [518, 165], [535, 175], [540, 165], [545, 148], [560, 140], [568, 125], [580, 108], [586, 118], [580, 140], [602, 142], [600, 155], [575, 168], [598, 172], [590, 188], [560, 190], [535, 208], [560, 218], [572, 215], [600, 190], [615, 176], [628, 180], [625, 200], [630, 225], [610, 264], [600, 300]]) },
  megilla: { from: B("esther"), T: 1110, poly: v(668, 0, [[843, 300], [848, 262], [862, 240], [895, 230], [925, 200], [950, 195], [1005, 148], [1020, 145], [1040, 130], [1058, 133], [1060, 150], [1045, 162], [1055, 182], [1095, 190], [1100, 180], [1096, 140], [1102, 118], [1120, 128], [1135, 118], [1148, 118], [1160, 95], [1172, 118], [1190, 118], [1205, 108], [1225, 98], [1240, 125], [1228, 170], [1230, 195], [1205, 202], [1235, 215], [1262, 205], [1272, 185], [1290, 178], [1296, 195], [1290, 210], [1300, 232], [1275, 270], [1270, 300]]) },
  hourglass: { from: B("kohelet"), T: 1110, poly: v(1336, 0, [[1512, 300], [1516, 275], [1530, 238], [1560, 228], [1565, 205], [1590, 195], [1625, 190], [1675, 145], [1705, 132], [1725, 132], [1728, 150], [1712, 162], [1725, 182], [1770, 188], [1812, 198], [1808, 185], [1822, 180], [1822, 30], [1808, 20], [1808, 4], [1925, 4], [1925, 22], [1908, 30], [1912, 190], [1920, 200], [1935, 195], [1948, 180], [1962, 180], [1965, 200], [1955, 212], [1965, 232], [1945, 264], [1935, 300]]) },
  shards: { from: B("eicha"), T: 1110, poly: v(0, 530, [[155, 830], [175, 810], [185, 775], [165, 745], [160, 725], [175, 690], [200, 655], [225, 645], [250, 645], [250, 675], [292, 678], [294, 705], [340, 675], [370, 660], [388, 660], [392, 675], [378, 692], [385, 708], [430, 715], [495, 730], [500, 722], [440, 685], [450, 680], [447, 655], [456, 615], [468, 650], [466, 675], [505, 680], [508, 665], [560, 662], [575, 665], [590, 640], [612, 645], [610, 675], [580, 705], [560, 720], [540, 735], [560, 742], [590, 725], [605, 712], [622, 705], [628, 720], [618, 735], [632, 755], [612, 794], [600, 830]]) },
  sheaf: { from: B("rut"), T: 1110, poly: v(668, 530, [[843, 830], [848, 795], [860, 770], [895, 755], [1005, 675], [1020, 665], [945, 650], [940, 635], [1000, 625], [960, 595], [1000, 590], [1060, 625], [1090, 610], [1120, 640], [1150, 650], [1155, 670], [1180, 630], [1165, 600], [1200, 592], [1240, 600], [1268, 625], [1262, 660], [1240, 690], [1245, 715], [1262, 722], [1280, 705], [1295, 708], [1292, 725], [1300, 745], [1320, 770], [1332, 800], [1330, 830]]) },
  lamp: { from: B("iyov"), T: 1110, poly: v(1336, 530, [[1495, 830], [1500, 800], [1530, 785], [1540, 770], [1525, 745], [1560, 740], [1590, 740], [1620, 730], [1605, 705], [1635, 700], [1630, 675], [1650, 680], [1670, 700], [1665, 675], [1685, 680], [1692, 670], [1715, 690], [1715, 712], [1760, 708], [1775, 716], [1745, 735], [1790, 742], [1800, 725], [1725, 665], [1735, 655], [1733, 630], [1742, 608], [1755, 635], [1752, 655], [1790, 655], [1815, 625], [1840, 612], [1845, 598], [1855, 615], [1895, 635], [1915, 612], [1950, 615], [1958, 645], [1935, 675], [1905, 695], [1888, 725], [1890, 742], [1910, 750], [1945, 765], [1962, 785], [1950, 830]]) },
  lily: { from: B("shir-hashirim"), T: 1110, poly: v(0, 0, [[172, 300], [178, 275], [195, 240], [210, 225], [180, 210], [165, 178], [200, 172], [196, 140], [215, 118], [250, 108], [268, 108], [285, 125], [318, 125], [338, 103], [332, 150], [368, 130], [390, 130], [388, 148], [378, 160], [384, 180], [395, 165], [410, 172], [410, 125], [430, 108], [428, 90], [445, 95], [460, 90], [465, 102], [495, 108], [510, 125], [545, 120], [552, 105], [582, 115], [575, 135], [585, 150], [612, 145], [590, 175], [590, 190], [610, 180], [628, 176], [628, 195], [628, 225], [610, 238], [612, 264], [612, 300]]) },
};
/** ציורי הכתובים (art/ketuvim, לא בגיט). תיקונים: [מקור x, y, רוחב, גובה, יעד x, y, רוחב, גובה, ריכוך]. כיפת זהב, צריח וזוג הוחלפו בנוף שלידם */
const K = (n) => `art/ketuvim/${n}.jpg`, M = (n) => `art/mishnah/${n}.jpg`;
const FIX = {
  kohelet: [[1340, 1335, 58, 51, 1277, 1335, 58, 51, 3], [1337, 1402, 50, 25, 1299, 1407, 50, 25, 2]],
  eicha: [[921, 1265, 40, 94, 879, 1265, 46, 94, 3]],
  tehilim: [[184, 657, 33, 32, 150, 657, 36, 32, 2], [417, 683, 15, 24, 403, 683, 14, 24, 1]],
  "divrei-b": [[90, 498, 194, 80, 318, 498, 194, 80, 8]],
  // חלונות גותיים: מטושטשים לאור רך ([x, y, רוחב, גובה])
  shulchan: [[0, 1040, 84, 410], [440, 1130, 114, 320]],
  obadiah: [[1308, 1290, 48, 30, 1252, 1290, 56, 30, 3]], micah: [[1445, 1264, 22, 28, 1414, 1264, 31, 28, 2]], nahum: [[1203, 1436, 26, 96, 1227, 1436, 30, 96, 2]],
  ramban: [[1067, 1194, 52, 124, 974, 1194, 52, 124, 3], [1075, 1276, 28, 30, 938, 1276, 28, 30, 2]],
  rashi: [[420, 1314, 50, 120, 224, 1314, 50, 120, 3], [424, 1382, 56, 50, 274, 1382, 62, 50, 3]],
  // מגדלים, כיפות וכתב משובש בציורי התפילה והמצוות
  "machzor-regalim": [[990, 1150, 60, 150, 926, 1150, 60, 150, 4], [1015, 1545, 62, 70, 1238, 1545, 62, 70, 4]],
  kinot: [[1012, 1246, 76, 72, 850, 1246, 78, 72, 3], [1012, 1212, 46, 114, 962, 1212, 50, 114, 3], [1394, 1238, 22, 40, 1368, 1238, 22, 40, 2]],
  machzor: [[484, 1420, 110, 126], [500, 1548, 84, 28], [420, 1268, 210, 40]],
  "sefer-hamitzvot": [[318, 1170, 105, 280], [430, 1170, 100, 280]],
  tiferet: [[1222, 1250, 210, 210]],
  siddur: [[765, 1490, 140, 50]],
  machshava: [[1340, 1333, 126, 75, 950, 1333, 160, 75, 3], [1535, 1336, 44, 92, 1579, 1336, 47, 92, 3]],
  bavli: [[148, 600, 40, 120], [656, 600, 46, 120]],
  ruth: [[1490, 1303, 55, 26, 1488, 1330, 62, 23, 2], [1470, 1315, 20, 18, 1470, 1334, 20, 19, 1]],
};
const twelve = (scene) => ({ base: B("trei-asar"), scene, top: 655, clean: 600, prop: "olive" });
/** base: שמיים ועיגול. scene: [ציור, מרכז אופקי, תחתית, רוחב] ביחס לציור. top: היכן הסצנה מתחילה */
const SCENES = {
  ys: { base: B("tehillim"), scene: [N("joshua"), 0.45, 0.792, 1.1], top: 655, clean: 600, prop: "shofar" },
  sf: { base: B("shoftim"), scene: [N("judges"), 0.5, 0.792, 1.2], top: 640, prop: "scales" },
  sa: { base: B("trei-asar"), scene: [N("samuel-1"), 0.5, 0.792, 1.2], top: 630, clean: 600, prop: "horn" },
  is: { base: B("divrei-hayamim"), scene: [N("isaiah"), 0.5, 0.792, 1.1], top: 655, prop: "coal" },
  jr: { base: B("yirmiyahu"), scene: [N("jeremiah"), 0.5, 0.792, 1.27], top: 625, clean: 640, skip: [400, 640, 738], prop: "almond" },
  // שנים עשר הנביאים: לכל אחד ציור משלו (art/nevim)
  ...Object.fromEntries([["ho", "hosea", 0.745, 1.06], ["jl", "joel", 0.775, 1.04], ["am", "amos", 0.745, 1.02], ["ob", "obadiah", 0.775, 1.1], ["mi", "micah", 0.785, 1], ["na", "nahum", 0.765, 1.07], ["hb", "habakkuk", 0.745, 1], ["zp", "zephaniah", 0.735, 1], ["hg", "haggai", 0.735, 1], ["zc", "zechariah", 0.79, 1], ["ml", "malachi", 0.76, 1.02]]
    .map(([c, n, y, w]) => [c, { ...twelve([N(n), 0.5, y, w]), top: 640 }])),
  jn: { ...twelve([M("jonah"), 0.5, 0.79, 1.08]), top: 640 },
  ps: { base: B("tehillim"), scene: [K("tehilim"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "crown", ink: ["כֹּל הַנְּשָׁמָה", "תְּהַלֵּל", "יָהּ"] },
  pr: { base: B("trei-asar"), scene: [K("mishlei"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "olive" },
  ss: { base: B("shir-hashirim"), scene: [K("shir"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "lily" },
  dn: { base: B("daniel"), scene: [K("daniel"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "ring" },
  es: { base: B("esther"), scene: [K("esther"), 0.48, 0.79, 1.04], top: 655, clean: 600, prop: "megilla" },
  ec: { base: B("kohelet"), scene: [K("kohelet"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "hourglass" },
  lm: { base: B("eicha"), scene: [K("eicha"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "shards" },
  ru: { base: B("rut"), scene: [K("ruth"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "sheaf" },
  jb: { base: B("iyov"), scene: [K("iyov"), 0.5, 0.79, 1.1], top: 655, clean: 600, prop: "lamp" },
  // ששה סדרי משנה, אבות ותלמוד בבלי: ציור לסדר, ושם המסכת נכתב באתר
  ...Object.fromEntries([["zr", "zeraim"], ["mo", "moed", 0.77], ["ns", "nashim", 0.78], ["nz", "nezikin"], ["kd", "kodashim", 0.78], ["th", "tahorot"], ["av", "avot"], ["bv", "bavli"],
    ["yr", "yerushalmi"], ["ts", "tosefta"], ["rt", "raba-torah"], ["rm", "raba-megilot"], ["mh", "mekhilta"], ["ag", "agada"], ["tn", "tanhuma"], ["rb", "rambam"], ["sa", "shulchan"],
    ["tu", "tur"], ["mr", "brura"], ["ch", "chinuch"], ["mu", "musar"], ["sl", "lashon"], ["cl", "chovot"], ["ms", "machshava"], ["zh", "zohar"], ["mn", "moreh"], ["kt", "kitzur"], ["hd", "haggadah"], ["tv", "teshuva"], ["rs", "rashi"], ["nb", "ramban"], ["py", "pele"], ["td", "tomer"], ["my", "mesilat"], ["oh", "orhachaim"]].map(([c, n, y = 0.79]) => [`seder-${c}`, { ...twelve([M(n), 0.5, y, 1]), top: 645 }])),
  // ספרים שנוספו: [ציור, אמצע, קו הפס, רוחב]
  ...Object.fromEntries([["sm", "sefer-hamitzvot", 0.55, 0.77, 0.82], ["sc", "selichot", 0.3, 0.735, 0.6], ["mz", "machzor", 0.45, 0.74, 0.6], ["cc", "chafetz-chaim", 0.5, 0.775, 1], ["ey", "ein-yaakov", 0.5, 0.775, 1], ["br", "moharan", 0.5, 0.775, 1], ["ty", "tanya", 0.5, 0.775, 1],
    ["rg", "machzor-regalim", 0.5, 0.775, 1], ["bi", "ben-ish-chai", 0.5, 0.775, 1], ["ti", "tiferet", 0.42, 0.74, 0.82], ["hr", "charedim", 0.5, 0.775, 1], ["qn", "kinot", 0.5, 0.775, 1]].map(([c, n, x, y, w]) => [`seder-${c}`, { ...twelve([M(n), x, y, w]), top: 640 }])),
  // הסידור: קרוב לבימה ולארון, בלי הקצוות
  "seder-sd": { ...twelve([M("siddur"), 0.5, 0.765, 0.53]), top: 645 },
  ma: { base: B("melachim-a"), prop: "crown", ink: ["וּשְׁלֹמֹה", "יָשַׁב עַל", "כִּסֵּא דָּוִד"] },
  mb: { base: B("iyov"), scene: [N("kings-2"), 0.5, 0.792, 1.18], top: 640, prop: "crown", ink: ["וַיַּעַל", "אֵלִיָּהוּ", "בַּסְעָרָה"] },
  sb: { base: B("previous/shmuel") },
  ca: { base: B("divrei-hayamim"), scene: [K("divrei-a"), 0.5, 0.79, 1], top: 655, prop: "harp", ink: ["לְךָ ה׳", "הַגְּדֻלָּה", "וְהַגְּבוּרָה"] },
  cb: { base: B("divrei-hayamim"), scene: [K("divrei-b"), 0.52, 0.775, 1.06], top: 640, prop: "harp", ink: ["מִי בָכֶם", "מִכׇּל עַמּוֹ", "וְיָעַל"] },
  ne: { base: B("ezra-nechemya"), scene: [K("ezra"), 0.5, 0.79, 1.1], top: 655, clean: 640, prop: "trowel", ink: ["הוּא", "יַצְלִיחַ", "לָנוּ"] },
};
/** מקום השורות במגילה: [x, y] של אמצע כל שורה, גודל וזווית */
const INK = { crown: [[823, 1055], [808, 1084], [792, 1113], 26, 10], harp: [[853, 1083], [840, 1104], [826, 1125], 21, 10], trowel: [[852, 1082], [838, 1103], [822, 1125], 23, 12] };

const font = fs.readFileSync("public/fonts/frank-ruhl-libre-hebrew-400.woff2").toString("base64");
const uri = async (f) => { const m = await sharp(f).metadata(); const w = Math.min(m.width, Math.floor((m.height * 1004) / 1417)); return `data:image/png;base64,${(await sharp(f).extract({ left: (m.width - w) >> 1, top: 0, width: w, height: m.height }).resize(1004, 1417, { fit: "fill" }).png().toBuffer()).toString("base64")}`; };
const raw = async (f) => {
  if (f === K("shir")) {
    // שיר השירים: שני צדי הנוף מחוברים זה לזה, בלי הזוג שבאמצע
    const cut = 424, W = 1664 - cut, H = 2496, mask = Buffer.from(`<svg width="${W}" height="${H}"><defs><filter id="b" x="-20%" width="140%"><feGaussianBlur stdDeviation="9"/></filter></defs><path d="M-90 -90H545V1290L425 1375V2600H-90Z" filter="url(#b)"/></svg>`);
    const left = await sharp(await sharp(f).extract({ left: 0, top: 0, width: W, height: H }).ensureAlpha().png().toBuffer()).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
    return `data:image/jpeg;base64,${(await sharp(await sharp(f).extract({ left: cut, top: 0, width: W, height: H }).png().toBuffer()).composite([{ input: left }]).jpeg({ quality: 97 }).toBuffer()).toString("base64")}`;
  }
  const layers = [];
  for (const [x, y, w, h, X = x, Y = y, dw = w, dh = h, soft = 0] of (/^art\/(ketuvim|mishnah|nevim)\//.test(f) && FIX[path.basename(f, ".jpg")]) || []) {
    if (!soft) { layers.push({ input: await sharp(await sharp(f).extract({ left: x, top: y, width: w, height: h }).blur(11).ensureAlpha().png().toBuffer()).composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="16"/></svg>`), blend: "dest-in" }]).png().toBuffer(), left: x, top: y }); continue; }
    const mask = await sharp({ create: { width: dw, height: dh, channels: 4, background: "#0000" } }).composite([{ input: { create: { width: dw - soft * 2, height: dh - soft * 2, channels: 4, background: "#fff" } }, left: soft, top: soft }]).png().toBuffer();
    layers.push({ input: await sharp(await sharp(f).extract({ left: x, top: y, width: w, height: h }).resize(dw, dh, { fit: "fill" }).ensureAlpha().png().toBuffer()).composite([{ input: await sharp(mask).blur(Math.max(0.6, soft / 2)).png().toBuffer(), blend: "dest-in" }]).png().toBuffer(), left: X, top: Y });
  }
  return `data:image/jpeg;base64,${(layers.length ? await sharp(f).composite(layers).jpeg({ quality: 97 }).toBuffer() : fs.readFileSync(f)).toString("base64")}`;
};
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
  }, { base: await uri(s.base), scene: s.scene && (await raw(s.scene[0])), sc: s.scene?.slice(1), top: s.top, clean: s.clean, skip: s.skip, prop: p && (await uri(p.from)), T: p?.T, poly: p?.poly, inkPoly: p?.ink, ink: s.ink, at: INK[s.prop] });
  fs.writeFileSync(`art/tanakh/${code}.jpg`, Buffer.from(out, "base64"));
}
await browser.close();
