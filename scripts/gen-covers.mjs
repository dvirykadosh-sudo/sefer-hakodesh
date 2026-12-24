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

// הפס התחתון: אותו עיצוב לכל 39 הספרים. [שורה עליונה, פרקים, שם, תיאור]
const V = JSON.parse(fs.readFileSync("src/data/cover-verses.json", "utf8"));
const N1 = "נביאים ראשונים", N2 = "נביאים אחרונים", K = "כתובים", T12 = "מתוך שנים עשר הנביאים";
const PANEL = {
  gn: ["תורה", "נ׳", "בראשית", "בריאת העולם, תולדות האבות והברית"], ex: ["תורה", "מ׳", "שמות", "היציאה ממצרים, מתן תורה ובניין המשכן"], lv: ["תורה", "כ״ז", "ויקרא", "קרבנות, כהונה, קדושה ועבודת המשכן"], nu: ["תורה", "ל״ו", "במדבר", "מפקד בני ישראל, מסעות המדבר והדגלים"], dt: ["תורה", "ל״ד", "דברים", "משנה תורה, הברכה ופרידת משה מהר נבו"],
  ys: [N1, "כ״ד", "יהושע", "לבוא אל הארץ"], sf: [N1, "כ״א", "שופטים", "בימי שפוט השופטים"], sa: [N1, "ל״א", "שמואל א׳", "שמואל הנביא, שאול ודוד"], sb: [N1, "כ״ד", "שמואל ב׳", "מלכות דוד וארון ה׳ בירושלים"], ma: [N1, "כ״ב", "מלכים א׳", "מלכות שלמה, בניין המקדש ואליהו הנביא"], mb: [N1, "כ״ה", "מלכים ב׳", "אליהו ואלישע, ומלכי יהודה וישראל עד הגלות"],
  is: [N2, "ס״ו", "ישעיהו", "חזיונות הנבואה, נחמה ומלכות ה׳ לעולם"], jr: [N2, "נ״ב", "ירמיהו", "נבואות החורבן והנחמה"], ez: [N2, "מ״ח", "יחזקאל", "נבואות החורבן, הנחמה וחזון המקדש"],
  ...Object.fromEntries(TREI.map(([c, he], i) => [c, [N2, ["י״ד", "ד׳", "ט׳", "א׳", "ד׳", "ז׳", "ג׳", "ג׳", "ג׳", "ב׳", "י״ד", "ג׳"][i], he, T12]])),
  ps: [K, "ק״נ", "תהלים", "מזמורי דוד ותהילות ישראל"], pr: [K, "ל״א", "משלי", "חכמה, מוסר ודברי בינה"], jb: [K, "מ״ב", "איוב", "ניסיון האמונה והמענה מן הסערה"], ss: [K, "ח׳", "שיר השירים", "שירת האהבה והקודש לשלמה"], ru: [K, "ד׳", "רות", "מגילת חסד וראשית מלכות דוד"], lm: [K, "ה׳", "איכה", "קינות על חורבן ירושלים ומקדשה"], ec: [K, "י״ב", "קהלת", "דברי חכמה, עתות החיים ויראת ה׳"], es: [K, "י׳", "אסתר", "מגילת הנס, הישועה וימי הפורים"], dn: [K, "י״ב", "דניאל", "חזיונות, ניסים וישועת דניאל בגוב האריות"],
  er: [K, "י׳", "עזרא", "שיבת ציון ובניין המקדש"], ne: [K, "י״ג", "נחמיה", "בניין חומות ירושלים"], ca: [K, "כ״ט", "דברי הימים א׳", "שרשרת הדורות ומלכות דוד"], cb: [K, "ל״ו", "דברי הימים ב׳", "המקדש ומלכי בית דוד"],
};
// שאריות של קווי הפס הישן שנוגעות במגילה: מימין ל-x (חלק מהרוחב) אין העתקה מתחת ל-y
for (const c of ["gn", "lv", "nu"]) PANEL[c][4] = [0, 77];
PANEL.sf[4] = [0.822, 73];
/** גוון השמיים של כל אחד מתרי עשר (מעלות סיבוב), כדי שלא ייראו כולם אותו ספר */
const HUE = Object.fromEntries(TREI.map(([c], i) => [c, [0, 100, 62, -72, -98, 128, -40, 80, -118, 48, -140, 24][i]]));

// ציורים מורכבים (scripts/gen-scenes.mjs). השם בעיגול נכתב מחדש היכן שהשמיים מספר אחר
const RETITLE = { ys: "יהושע", mb: "מלכים", sa: "שמואל", is: "ישעיהו", pr: "משלי", ps: "תהלים" };
for (const c of fs.existsSync("art/tanakh") ? fs.readdirSync("art/tanakh").map((f) => f.slice(0, -4)) : []) {
  const f = path.resolve(`art/tanakh/${c}.jpg`);
  if (BOOKS[c]) BOOKS[c] = [f, RETITLE[c] ?? BOOKS[c][1]];
}
HUE.pr = 80;
// סדרי המשנה והתלמוד: כריכה עם שם הסדר (לקיר), וכריכה ריקה (‎-b) שהאתר כותב בה את שם המסכת. [שם, פס עליון, תיאור, שורה אחרונה, גוון, המפתח באתר (תחום או קבוצה), שם מלא]
const MS = "ששה סדרי משנה";
const SEDER = {
  zr: ["זרעים", MS, "ברכות, תפילה ומצוות הארץ", "י״א מסכתות", -140, "סדר זרעים"], mo: ["מועד", MS, "השבת, הרגלים והמועדים", "י״ב מסכתות", 62, "סדר מועד"], ns: ["נשים", MS, "נישואין, משפחה ונדרים", "ז׳ מסכתות", 24, "סדר נשים"],
  nz: ["נזיקין", MS, "דיני ממונות, בתי דין ומוסר", "י׳ מסכתות", -40, "סדר נזיקין"], kd: ["קדשים", MS, "המקדש, העבודה והקרבנות", "י״א מסכתות", 100, "סדר קדשים"], th: ["טהרות", MS, "הלכות טומאה וטהרה", "י״ב מסכתות", -98, "סדר טהרות"],
  av: ["אבות", "משנה", "דרך ארץ, מידות וחכמת חיים", "ו׳ פרקים", 128, "Pirkei Avot", "פרקי אבות"], bv: ["תלמוד בבלי", "תורה שבעל פה", "סוגיות הש״ס, רש״י ותוספות", "ל״ז מסכתות", -72, "BAVLI", "תלמוד בבלי"],
  yr: ["תלמוד ירושלמי", "תורה שבעל פה", "תורת חכמי ארץ ישראל", "ל״ט מסכתות", -115, "YERUSHALMI", "תלמוד ירושלמי"], ts: ["תוספתא", "תורה שבעל פה", "דברי התנאים שמחוץ למשנה", "ששה סדרים", 135, "TOSEFTA", "תוספתא"],
  rt: ["מדרש רבה", "מדרשי חז״ל", "דרשות חכמים על חמשה חומשי תורה", "בראשית – דברים", 45, "רבות על התורה", "מדרש רבה על התורה"], rm: ["מדרש רבה", "מדרשי חז״ל", "דרשות חכמים על המגילות", "חמש מגילות", 20, "רבות על חמש המגילות", "מדרש רבה על המגילות"],
  mh: ["מכילתא", "מדרשי הלכה", "מדרש התנאים על ספר שמות", "מבית מדרשו של רבי ישמעאל", 90, "מדרשי הלכה", "מכילתא דרבי ישמעאל"], ag: ["מדרשי אגדה", "מדרשי חז״ל", "סיפורי חכמים, אמונה ומוסר", "ג׳ ספרים", -140, "מדרשי אגדה", "מדרשי אגדה"],
  tn: ["מדרש תנחומא", "מדרשי חז״ל", "ילמדנו רבינו, לפי פרשות השבוע", "נ״ד פרשות", -60, "מדרש תנחומא", "מדרש תנחומא"], rb: ["משנה תורה", "הלכה ופסיקה", "היד החזקה לרמב״ם", "י״ד ספרים", -30, "משנה תורה", "משנה תורה לרמב״ם"],
  sa: ["שולחן ערוך", "הלכה ופסיקה", "פסקי ההלכה של מרן רבי יוסף קארו", "ארבעה חלקים", 70, "שולחן ערוך", "שולחן ערוך"],
  tu: ["ארבעה טורים", "הלכה ופסיקה", "רבי יעקב בעל הטורים", "ארבעה חלקים", 150, "טור", "ארבעה טורים"], mr: ["משנה ברורה", "הלכה ופסיקה", "ההלכה למעשה בדורות האחרונים", "משנה ברורה, חיי אדם", -10, "פוסקים אחרונים", "משנה ברורה ופוסקים"],
  ch: ["ספר החינוך", "מניין המצוות", "המצוות וטעמיהן, לפי סדר הפרשות", "תרי״ג מצוות", 110, "מניין המצוות", "ספר החינוך"], mu: ["אורחות צדיקים", "מוסר ומידות", "ספר המידות והדרך הטובה", "כ״ח שערים", -90, "מוסר", "אורחות צדיקים"],
  sl: ["שמירת הלשון", "מוסר ודרך ארץ", "מאת החפץ חיים", "שני חלקים", -150, "שמירת הלשון", "שמירת הלשון"], cl: ["חובות הלבבות", "אמונה ומוסר", "רבינו בחיי אבן פקודה", "עשרה שערים", 30, "חובות הלבבות", "חובות הלבבות"],
  ms: ["ספרי מחשבה", "אמונה ומחשבה", "הכוזרי ושמונה פרקים", "יסודות האמונה", -50, "מחשבה", "ספרי מחשבה"], zh: ["ספר הזוהר", "תורת הסוד", "רבי שמעון בר יוחאי וחבריו", "על התורה", 0, "ספר הזוהר", "ספר הזוהר"],
  mn: ["מורה נבוכים", "אמונה ומחשבה", "חיבורו של הרמב״ם ביסודות האמונה", "ג׳ חלקים", -20, "Guide for the Perplexed", "מורה נבוכים לרמב״ם"], kt: ["קיצור שו״ע", "הלכה ופסיקה", "מאת רבי שלמה גאנצפריד", "רכ״א סימנים", 85, "Kitzur Shulchan Arukh", "קיצור שולחן ערוך"],
  hd: ["הגדה", "סדר ליל פסח", "מקדש ועד נרצה", "נוסח עדות המזרח", -75, "HAGGADAH", "הגדה של פסח"],
  tv: ["שערי תשובה", "מוסר ומידות", "רבינו יונה גירונדי", "ארבעה שערים", -110, "Sha'arei Teshuvah", "שערי תשובה"],
  my: ["מסילת ישרים", "מוסר ומידות", "רבי משה חיים לוצאטו", "כ״ו פרקים", 40, "Mesillat Yesharim", "מסילת ישרים"], td: ["תומר דבורה", "מוסר ומידות", "רבי משה קורדובירו", "עשרה פרקים", 140, "Tomer Devorah", "תומר דבורה"],
  py: ["פלא יועץ", "מוסר ומידות", "רבי אליעזר פאפו", "לפי סדר האל״ף בי״ת", 80, "Pele Yoetz", "פלא יועץ"], oh: ["אור החיים", "מפרשי התורה", "רבי חיים בן עטר", "על חמשה חומשי תורה", -70, "ORHACHAIM", "אור החיים הקדוש"],
  rs: ["רש״י", "מפרשי התורה", "רבי שלמה יצחקי", "פשוטו של מקרא", 25, "RASHI", "פירוש רש״י על התורה"], nb: ["רמב״ן", "מפרשי התורה", "רבי משה בן נחמן", "פשט, אגדה וסוד", 115, "RAMBAN", "פירוש הרמב״ן על התורה"],
  sm: ["ספר המצוות", "מניין המצוות", "מניין תרי״ג המצוות לרמב״ם", "עשה ולא תעשה", 60, "ספר המצוות", "ספר המצוות לרמב״ם"], cc: ["חפץ חיים", "הלכה ומוסר", "הלכות לשון הרע ורכילות", "רבי ישראל מאיר הכהן", -25, "CHAFETZCHAIM", "ספר חפץ חיים"],
  ey: ["עין יעקב", "אגדות חז״ל", "אגדות התלמוד, לפי המסכתות", "רבי יעקב בן חביב", 105, "עין יעקב", "עין יעקב"], ty: ["תניא", "תורת החסידות", "רבי שניאור זלמן מלאדי", "ליקוטי אמרים", -80, "ספר התניא", "ספר התניא"],
  br: ["ליקוטי מוהר״ן", "תורת החסידות", "תורת רבי נחמן מברסלב", "קמא ותניינא", 130, "ליקוטי מוהר״ן", "ליקוטי מוהר״ן"], bi: ["בן\u00a0איש חי", "הלכה ודרוש", "רבי יוסף חיים מבגדאד", "לפי פרשות השבוע", 15, "BENISHHAI", "ספר בן איש חי"],
  ti: ["תפארת ישראל", "אמונה ומחשבה", "המהר״ל מפראג על התורה ומעלתה", "ע׳ פרקים", -125, "Tiferet Yisrael", "תפארת ישראל"], hr: ["ספר חרדים", "מוסר ומצוות", "רבי אלעזר אזכרי, מחכמי צפת", "המצוות לפי איברי הגוף", 95, "ספר חרדים", "ספר חרדים"],
  mz: ["מחזור", "ימים נוראים", "ראש השנה ויום הכיפורים", "נוסח עדות המזרח", 35, "MACHZOR", "מחזור לימים נוראים"], rg: ["שלוש רגלים", "תפילה וברכות", "פסח, שבועות וסוכות", "נוסח עדות המזרח", 75, "REGALIM", "תפילות שלוש רגלים"],
  sc: ["סליחות", "ימי הרחמים", "אשמורת הבוקר בחודש אלול", "נוסח עדות המזרח", -55, "SELICHOT", "סדר סליחות"], qn: ["קינות", "תשעה באב", "איכה, קינות ונחמה", "נוסח עדות המזרח", -5, "KINOT", "סדר תשעה באב"],
  sd: ["סידור", "תפילה וברכות", "תפילות החול, השבת והמועדים", "נוסח עדות המזרח", 55, "SIDDUR", "סידור עדות המזרח"],
};
for (const [c, [he, top, about, last, hue]] of Object.entries(SEDER)) {
  const f = path.resolve(`art/tanakh/seder-${c}.jpg`);
  if (!fs.existsSync(f)) continue;
  const full = SEDER[c][6] ?? `סדר ${he}`;
  BOOKS[`seder-${c}`] = [f, he]; PANEL[`seder-${c}`] = [top, "", full, about, null, last];
  BOOKS[`seder-${c}-b`] = [f, " "]; PANEL[`seder-${c}-b`] = ["", "", "", "", null, " "];
  V[`seder-${c}`] = V[`seder-${c}-b`] = " "; HUE[`seder-${c}`] = HUE[`seder-${c}-b`] = hue;
}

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
const draw = (src, ring, top, bottom, mid, panel, verse, hue) =>
  page.evaluate(async ({ src, ring, top, bottom, mid, panel, verse, hue, W, H }) => {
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
    if (hue) {
      // מסובבים את הגוון רק בכחול-סגול של השמיים. הזהב, האבן והעצים נשארים
      const d = g.getImageData(0, 0, W, Math.round(H * 0.62)), a = d.data;
      const c = Math.cos((hue * Math.PI) / 180), n = Math.sin((hue * Math.PI) / 180);
      const M = [0.213 + c * 0.787 - n * 0.213, 0.715 - c * 0.715 - n * 0.715, 0.072 - c * 0.072 + n * 0.928, 0.213 - c * 0.213 + n * 0.143, 0.715 + c * 0.285 + n * 0.14, 0.072 - c * 0.072 - n * 0.283, 0.213 - c * 0.213 - n * 0.787, 0.715 - c * 0.715 + n * 0.715, 0.072 + c * 0.928 + n * 0.072];
      for (let i = 0; i < a.length; i += 4) {
        const y = (i / 4 / W) | 0, [r, q, b] = [a[i], a[i + 1], a[i + 2]];
        const m = Math.min(1, Math.max(0, (b - q) / 14)) * Math.min(1, Math.max(0, (b - r + 34) / 30)) * Math.min(1, (d.height - y) / (H * 0.2));
        if (m > 0) for (let j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - m) + (M[j * 3] * r + M[j * 3 + 1] * q + M[j * 3 + 2] * b) * 1.45 * m;
      }
      g.putImageData(d, 0, 0);
    }
    if (verse) {
      // מרכז העיגול ורדיוסו נמדדים מן הציור: הזהב הבהיר התחתון והימני ביותר על הצירים
      const px = g.getImageData(0, 0, W, H).data, at = (x, y) => { const i = (Math.round(y) * W + Math.round(x)) * 4; return [px[i], px[i + 1], px[i + 2]]; };
      const gold = ([r, q, b]) => r > 150 && r - b > 60;
      let bot = 0; for (let y = Math.round(H * 0.4); y < H * 0.475; y++) if (gold(at(W / 2 + 3, y)) && gold(at(W / 2 - 3, y)) && gold(at(W / 2 + 12, y)) && gold(at(W / 2 - 12, y)) && gold(at(W / 2 + 21, y - 0.8)) && gold(at(W / 2 - 21, y - 0.8))) bot = y; else if (bot && y > bot + (bot < H * 0.44 ? 26 : 4)) break;
      const cy = H * 0.2755, R = bot - cy, r0 = R + 9, r1 = R + 66;
      const cx = W / 2, d = g.getImageData(0, 0, W, H), a = d.data;
      // מחיקת הפסוק הישן: מילוי רדיאלי בין הרקע שליד הטבעת לרקע שמעבר לכתב
      const mean = (r, t) => { const s = [0, 0, 0]; let n = 0; for (let k = -10; k <= 10; k++) for (let e = -2; e <= 2; e++) { const p = at(Math.min(W - 1, Math.max(0, cx + (r + e) * Math.cos(t + k * 0.006))), cy + (r + e) * Math.sin(t + k * 0.006)); if (p[0] > 175) continue; n++; for (let j = 0; j < 3; j++) s[j] += p[j]; } return n ? s.map((v) => v / n) : null; };
      const T0 = 0.3, T1 = Math.PI - 0.3, S = 900, inn = [], out = [];
      for (let i = 0; i <= S; i++) { const t = T0 + ((T1 - T0) * i) / S; inn.push(mean(r0 + 1, t)); out.push(mean(r1 + 2, t)); }
      // היכן שאין מדידה: השכן הקרוב
      for (const l of [inn, out]) { const ok = l.map((v, i) => (v ? i : -1)).filter((i) => i >= 0); l.forEach((v, i) => { if (!v) l[i] = l[ok.reduce((b, j) => (Math.abs(j - i) < Math.abs(b - i) ? j : b), ok[0])]; }); }
      for (let y = Math.floor(cy - 80); y < cy + r1 + 2; y++) for (let x = Math.floor(cx - r1); x < cx + r1; x++) {
        const r = Math.hypot(x - cx, y - cy); if (r < r0 || r > r1) continue;
        let t = Math.atan2(y - cy, x - cx); if (t < -Math.PI / 2) t += 2 * Math.PI;
        if (t < T0 || t > T1) continue;
        const i = ((t - T0) / (T1 - T0)) * S | 0, k = (r - r0) / (r1 - r0), m = Math.min(1, (t - T0) / 0.05, (T1 - t) / 0.05, (r - r0) / 3, (r1 - r) / 4), n = (Math.random() - 0.5) * 5, o = (y * W + x) * 4;
        for (let j = 0; j < 3; j++) a[o + j] = a[o + j] * (1 - m) + (inn[i][j] * (1 - k) + out[i][j] * k + n) * m;
      }
      g.putImageData(d, 0, 0);
      const cl = verse.match(/[^\u05b0-\u05c7][\u05b0-\u05c7]*/g);
      g.font = "500 40px F";
      const wd = (c) => g.measureText(c).width + (c === " " ? 5 : 1.6), len = cl.reduce((s, c) => s + wd(c), 0), rt = R + 48;
      let t = Math.PI / 2 - len / 2 / (rt - 12);
      g.textBaseline = "alphabetic"; g.fillStyle = "#f0deb0"; g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 7; g.shadowOffsetY = 2;
      for (const c of cl) { const w = wd(c) / (rt - 12); t += w / 2; g.save(); g.translate(cx + rt * Math.cos(t), cy + rt * Math.sin(t)); g.rotate(t - Math.PI / 2); g.fillText(c, 0, 0); g.restore(); t += w / 2; }
      g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0; g.textBaseline = "middle";
    }
    if (panel) {
      // תחילת הפס: השורה הראשונה שכולה בהירה משמאל
      const im = g.getImageData(0, 0, W, H), a = im.data, X = Math.round(W * 0.05);
      const row = (y) => { const s = [0, 0, 0]; for (let x = X; x < X + 60; x++) for (let j = 0; j < 3; j++) s[j] += a[(y * W + x) * 4 + j] / 60; return s; };
      let T = Math.round(H * 0.74); while (T < H * 0.86 && !(row(T)[2] > 205 && row(T + 6)[2] > 205)) T++;
      T -= 1;
      const h = H - T, p = Object.assign(document.createElement("canvas"), { width: W, height: h }), q = p.getContext("2d", { willReadFrequently: true });
      const bgc = q.createLinearGradient(0, 0, 0, h); bgc.addColorStop(0, "#fbf4e2"); bgc.addColorStop(1, "#f1e4c6"); q.fillStyle = bgc; q.fillRect(0, 0, W, h);
      const gl = q.createLinearGradient(0, 0, W, 0); [[0, "#8f6a26"], [0.5, "#dcbb6a"], [1, "#8f6a26"]].forEach(([o, c]) => gl.addColorStop(o, c));
      q.fillStyle = gl; q.fillRect(0, 0, W, 5); q.fillRect(0, h - 5, W, 5);
      // מסגרת דקה עם פינות שקועות
      q.strokeStyle = "#b8924a"; const e = 22, n = 24;
      for (const [o, lw] of [[0, 2.2], [7, 1]]) { q.lineWidth = lw; const [l, t, r, b] = [e + o, e + o - 2, W - e - o, h - e - o + 2]; q.beginPath(); q.moveTo(l + n, t); q.lineTo(r - n, t); q.arc(r, t, n, Math.PI, Math.PI / 2, true); q.lineTo(r, b - n); q.arc(r, b, n, -Math.PI / 2, Math.PI, true); q.lineTo(l + n, b); q.arc(l, b, n, 0, -Math.PI / 2, true); q.lineTo(l, t + n); q.arc(l, t, n, Math.PI / 2, 0, true); q.closePath(); q.stroke(); }
      q.direction = "rtl"; q.textAlign = "center"; q.textBaseline = "alphabetic";
      const z = Math.min(1, h / 300), fit = (t, y, px, wt, max, col) => { px = Math.round(px * z); do { q.font = `${wt} ${px}px F`; px--; } while (q.measureText(t).width > max); q.fillStyle = col; q.fillText(t, W / 2, y); };
      fit(panel[0], h * 0.27, 34, 500, 300, "#7a5a22");
      fit(panel[5] ? panel[2] : `ספר ${panel[2]}`, h * (z < 0.9 ? 0.56 : 0.575), 82, 700, 760, "#3b2413");
      fit(panel[3], h * (z < 0.9 ? 0.725 : 0.755), 39, 500, 850, "#4d3520");
      fit(panel[5] ? panel[5] : panel[1] === "א׳" ? "פרק אחד" : `פרקים א׳ – ${panel[1]}`, h * (z < 0.9 ? 0.855 : 0.885), 30, 500, 400, "#7a5a22");
      // המגילה והכלים שמימין מונחים על הפס: מה ששונה מצבע הפס הישן נשאר, והשאר מתחלף
      const f = q.getImageData(0, 0, W, h), b = f.data, x0 = Math.round(W * 0.615), yEnd = Math.min(h, 160);
      // רק מה שמחובר לציור שמעל הפס (מילוי מלמעלה), כדי שהכתב הישן לא ייכנס
      const bs = Array.from({ length: yEnd }, (_, y) => { const s = [0, 0, 0]; for (let x = x0; x < x0 + 12; x++) for (let j = 0; j < 3; j++) s[j] += a[((T + y) * W + x) * 4 + j] / 12; return s; }), D = (x, y) => { const s = ((T + y) * W + x) * 4; return Math.max(Math.abs(a[s] - bs[y][0]), Math.abs(a[s + 1] - bs[y][1]), Math.abs(a[s + 2] - bs[y][2])); };
      const on = new Uint8Array(W * yEnd), st = [];
      for (let x = x0; x < W; x++) for (let y = 0; y < 14; y++) if (D(x, y) > 9 && !on[y * W + x]) { on[y * W + x] = 1; st.push([x, y]); }
      while (st.length) { const [x, y] = st.pop(); for (const [u, v] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (u >= x0 && u < W && v >= 0 && v < yEnd && !on[v * W + u] && D(u, v) > 9) { on[v * W + u] = 1; st.push([u, v]); } }
      for (let y = 0; y < yEnd; y++) { const base = bs[y]; for (let x = x0; x < W; x++) {
        const s = ((T + y) * W + x) * 4, o = (y * W + x) * 4, dif = Math.max(Math.abs(a[s] - base[0]), Math.abs(a[s + 1] - base[1]), Math.abs(a[s + 2] - base[2]));
        if (!on[y * W + x] || (panel[4] && x > panel[4][0] * W && y > panel[4][1])) continue;
        const al = Math.min(1, Math.max(0, (dif - 9) / 26)) * Math.min(1, ((panel[4] && x > panel[4][0] * W ? panel[4][1] : yEnd) - y) / 5) * Math.min(1, (x - x0) / 10);
        for (let j = 0; j < 3; j++) b[o + j] = b[o + j] * (1 - al) + a[s + j] * al;
      } }
      g.putImageData(f, 0, T);
      return cv.toDataURL("image/png").split(",")[1];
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
  }, { src, ring, top, bottom, mid, panel, verse, hue, W, H });

fs.mkdirSync(OUT, { recursive: true });
const colors = {}, seders = {};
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
// "node scripts/gen-covers.mjs volumes": כריכה לכל כרך PDF (חלק, טווח הפרקים), אל art/volumes. משם pdf-volumes.mjs מכניס אותן לקבצים
if (process.argv[2] === "volumes") {
  fs.mkdirSync("art/volumes", { recursive: true });
  const ART = { "melachim-1": "ma", "melachim-2": "ma", "melachim-3": "mb", "melachim-4": "mb", "divrei-hayamim-1": "ca", "divrei-hayamim-2": "cb", "divrei-hayamim-3": "cb", "ezra-nechemya": "er", "ezra-nechemya-1": "er", "ezra-nechemya-2": "ne",
    "megillot-1": "ss", "megillot-2": "ec", "megillot-3": "es", "trei-asar-1": "ho", "trei-asar-2": "am", "trei-asar-3": "mi", "trei-asar-4": "zc", "trei-asar-5": "ml",
    daniel: "dn", iyov: "jb", mishlei: "pr", "shmuel-a": "sa", "shmuel-b": "sb", shoftim: "sf", tehillim: "ps", yechezkel: "ez", yehoshua: "ys", yeshayahu: "is", yirmiyahu: "jr", "sefer-bereshit": "gn", "sefer-shemot": "ex", "sefer-vayikra": "lv", "sefer-bamidbar": "nu", "sefer-devarim": "dt" };
  const RING = { megillot: "חמש מגילות", "trei-asar": "תרי עשר", "ezra-nechemya": "עזרא ונחמיה" };
  let n = 0;
  for (const name of fs.readdirSync("public/pdf").filter((f) => f.endsWith(".pdf") && !f.startsWith("parashat-")).map((f) => f.slice(0, -4))) {
    const base = name.replace(/-\d$/, ""), code = ART[name] ?? ART[base], j = JSON.parse(fs.readFileSync(path.join(ROOT, "covers", `${name}.json`), "utf8"));
    const [file, ring = null] = BOOKS[code], P = PANEL[code], [, chapters] = j.range.split(/\s{2,}/), multi = !chapters;
    const buf = fs.readFileSync(path.resolve(ROOT, file)), mime = file.endsWith("png") ? "png" : "jpeg";
    const about = multi ? (j.tagline.includes("זכריה") ? j.tagline : j.range) : P[3];
    const png = await draw(`data:image/${mime};base64,${buf.toString("base64")}`, RING[base] ?? ring, null, null, null, [P[0], "", (j.vol === "ספר שלם" ? `ספר ${j.name}`.replace("ספר חמש", "חמש").replace("ספר תרי", "תרי") : `${j.name}, ${j.vol}`), about.replace(/דברי הימים ([אב])(?!׳)/g, "דברי הימים $1׳"), P[4], multi ? " " : chapters], V[code], HUE[code]);
    await sharp(Buffer.from(png, "base64")).jpeg({ quality: 88, mozjpeg: true }).toFile(`art/volumes/${name}.jpg`);
    n++;
  }
  await browser.close();
  console.log(`${n} כריכות כרכים`);
  process.exit(0);
}
// "node scripts/gen-covers.mjs books": רק כריכות 39 הספרים
const only = process.argv[2] === "books";
for (const [code, [file, ring = null, top = null, bottom = null, mid = null]] of Object.entries(BOOKS)) {
  if (only && !PANEL[code]) continue;
  const buf = fs.readFileSync(path.resolve(ROOT, file));
  const png = Buffer.from(await draw(`data:image/${file.endsWith("png") ? "png" : file.endsWith("webp") ? "webp" : "jpeg"};base64,${buf.toString("base64")}`, ring, top, bottom, mid, PANEL[code], V[code], HUE[code]), "base64");
  if (code === "site") site = png;
  if (code.startsWith("p:")) {
    await parasha(png, code.slice(2));
    continue;
  }
  const id = code === "site" || code.startsWith("seder-") ? code : `book-${code}`;
  await sharp(png).resize(720, 1016).webp({ quality: 80 }).toFile(`${OUT}/${id}.webp`);
  await sharp(png).resize(300, 423).webp({ quality: 76 }).toFile(`${OUT}/${id}-s.webp`);
  // צבע השדרה: ממוצע החלק העליון של הציור, מוכהה מעט
  const { channels } = await sharp(await sharp(png).extract({ left: 0, top: 120, width: 150, height: 330 }).toBuffer()).stats();
  const m = channels.slice(0, 3).map((x) => x.mean), avg = (m[0] + m[1] + m[2]) / 3;
  const c = m.map((x) => Math.max(12, Math.min(110, Math.round((avg + (x - avg) * 1.6) * 1.35))));
  if (code.startsWith("seder-")) { if (!code.endsWith("-b")) seders[SEDER[code.slice(6)][5]] = [code, `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`, PANEL[code][2], PANEL[code][0]]; }
  else if (code !== "site") colors[TITLES[code]] = [code, `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`];
}
fs.writeFileSync("src/data/covers.json", JSON.stringify(colors) + "\n");
if (Object.keys(seders).length) fs.writeFileSync("src/data/seder-covers.json", JSON.stringify(seders) + "\n");
if (only) {
  await browser.close();
  console.log(`${Object.keys(colors).length} כריכות ספרים`);
  process.exit(0);
}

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
