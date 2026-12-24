// תוכן העניינים של המחזורים, הסליחות ותשעה באב (נוסח עדות המזרח), אל src/data/machzor.json.
// נשמרים מקומית: ויקיטקסט (CC BY-SA 4.0) ב-content/siddur/machzor.json, והסליחות (Torat Emet, נחלת הכלל) ב-selichot.json.
// ראש השנה נטען חי מ-Sefaria, כי הרישיון שלו שם אינו ידוע.  הרצה: node scripts/gen-machzor.mjs
import fs from "node:fs";
import { plain, wikiPage } from "./wikisource-siddur.mjs";

const S = "https://www.sefaria.org";
const get = async (p) => {
  for (let i = 0; i < 8; i++) {
    const r = await fetch(S + p).catch(() => null);
    if (r?.ok) return r.json();
    await new Promise((x) => setTimeout(x, (Number(r?.headers.get("retry-after")) || 4) * 1000));
  }
  throw new Error(p);
};
const bare = (s) => s.replace(/<small>.*?<\/small>/g, "").replace(/<[^>]+>/g, " ").replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, "").replace(/[־׀|]/g, " ").replace(/\s+/g, " ").trim();
const he = (s) => s.replace(/"/g, "״").replace(/'/g, "׳").trim();
const leaves = (n) => (Array.isArray(n.chapters) && n.chapters.some((c) => c && !Array.isArray(c) && typeof c === "object") ? n.chapters.flatMap(leaves) : [n]);
const shape = async (t) => leaves((await get(`/api/shape/${encodeURIComponent(t)}`))[0]).map((n) => ({ ref: n.title.slice(t.length + 2), he: he(n.heTitle).split(", ").slice(1).join(", "), n: Array.isArray(n.chapters) ? n.chapters.length : 0 }));
/** [מזהה, שם, תחילת הכתובות באנגלית] לכל תפילה, לפי הסדר */
const group = (parts, services) => {
  const used = new Set();
  const out = services.map(([id, name, pre]) => ({ id, he: name, parts: parts.filter((p) => pre.some((x) => p.ref === x || p.ref.startsWith(`${x}, `)) && !used.has(p.ref)).map((p) => (used.add(p.ref), [p.ref, p.he.split(", ").at(-1).replace("פסקי דזמרה", "פסוקי דזמרה").replace(/ליום א׳$/, "ליום ראשון")])) }));
  const left = parts.filter((p) => !used.has(p.ref));
  if (left.length || out.some((s) => !s.parts.length)) throw new Error(`נשארו: ${left.map((p) => p.ref)}`);
  return out;
};

const RH = "Machzor Rosh Hashanah Edot HaMizrach", SL = "Selichot Edot HaMizrach";
const rh = group(await shape(RH), [
  ["erev", "ערב ראש השנה", ["Annulment of Vows and Curses", "Eiruv Tavshilin", "Candle Lighting"]], ["mincha-erev", "מנחה לערב ראש השנה", ["Mincha for Erev Rosh Hashana"]], ["arvit", "ערבית", ["Kabbalat Shabbat", "Arvit"]],
  ["leil", "ליל ראש השנה: קידוש וסימנים", ["Nighttime Kiddush", "Seder Rosh Hashana", "Masekhet Rosh Hashana", "Zohar Study for Rosh Hashana Night", "Birkat Hamazon"]], ["shacharit", "שחרית", ["Shacharit"]],
  ["torah", "קריאת התורה", ["Opening of the Ark", "Blessing on the Torah", "Reading of the Torah for the First Day", "Reading of the Torah for the Second Day", "Maftir", "Haftarah for the First Day of Rosh Hashana", "Haftarah for the Second Day of Rosh Hashana", "Blessing after the Haftarah"]],
  ["musaf", "תקיעת שופר ומוסף", ["Sounding of the Shofar", "Unetanneh Tokef", "Musaf"]], ["kiddush", "קידוש היום", ["Daytime Kiddush"]], ["mincha", "מנחה", ["Mincha"]], ["tashlich", "תשליך", ["Tashlich"]], ["motzei", "מוצאי ראש השנה", ["Arvit for Motzei Rosh Hashana", "Havdalah"]],
]);

// יום הכיפורים, תשעה באב, הצומות ושלוש רגלים: ויקיטקסט (CC BY-SA 4.0), נשמרים מקומית ונפתחים מיד
const [W_YK, W_MO, W_TA] = await Promise.all(["סדר יום הכיפורים", "סדר מועדים וזמנים", "סדר חמש תעניות"].map(wikiPage));
const local = {};
const opening = (x) => {
  const line = plain(x.replace(/<small>(?:(?!<small>).)*?<\/small>/g, (m) => (plain(m).length < 60 ? " " : m))).replace(/^\s*(יש אומרים|במוצאי שבת אומרים|במוצאי שבת יש מוסיפים|יש מוסיפים|אין אומרים קינה זו במוצאי שבת)\s*/, "");
  return /^יתגדל/.test(line) ? "קדיש" : line.split(/[.,:?]/)[0].split(" ").slice(0, 5).join(" ").replace(/יאהדונהי/g, "").replace(/יהוה/g, "ה׳").replace(/\(.*?\) /, "").replace(/ {2,}/g, " ").trim();
};
/** תפילה מתוך דף: i הוא מספר הכותרת, או [i, שם], או [i, { מהפסקה: שם או null לשם מהפתיחה }] לחלק שיש בו כמה פיוטים */
const wiki = (key, page) => {
  const used = new Set();
  const svc = (id, name, list) => ({ id, he: name, parts: list.flatMap((it) => {
    const [i, how] = Array.isArray(it) ? it : [it];
    const p = page.parts[i];
    used.add(i);
    const put = (k, name, x) => { local[k] = x; return [k, name]; };
    if (how && typeof how === "object") { const at = Object.keys(how).map(Number); return at.map((a, n) => { const x = p.x.slice(a, at[n + 1]); return put(`${key}${i}.${a}`, how[a] ?? opening(x[0]), x); }); }
    return [put(`${key}${i}`, how ?? p.title.replace(/ \([^)]*\)$/, ""), p.x)];
  }) });
  const done = (skip = []) => { const left = page.parts.filter((p, i) => p.x.length && !used.has(i) && !skip.includes(i)); if (left.length) throw new Error(`נשארו: ${left.map((p) => p.title)}`); };
  return { svc, done };
};
const Y = wiki("yk", W_YK), M = wiki("mo", W_MO), A = wiki("ta", W_TA);
const yk = [
  Y.svc("erev", "ערב יום הכיפורים", [0, [1, "מלקות"]]), Y.svc("mincha-erev", "מנחה לערב יום הכיפורים", [4, 5, [6, "עמידה"], [7, "סיום התפילה"]]),
  Y.svc("seuda", "סעודה מפסקת וברכת הבנים", [[2, "בקשה קודם הסעודה"], [10, "בקשה לאחר הסעודה"], [8, "הדלקת נרות"], 9]),
  Y.svc("arvit", "כל נדרי וערבית", [11, 12, 13, 14, 15, 17, [18, "קריאת שמע וברכותיה"], [19, "עמידה"], [20, "סליחות"], [21, "סיום התפילה"]]),
  Y.svc("shacharit", "שחרית", [23, 24, 25, 26, 28, 29, 30, 31, 32, [33, "פיוטים"], [34, "פסוקי דזמרה"], [35, "קריאת שמע וברכותיה"], [36, "עמידה"], [37, "חזרה"], [38, "סליחות"]]),
  Y.svc("torah", "קריאת התורה", [40, 41, [42, "הפטרה"], [43, "מי שברך"], 44]),
  Y.svc("musaf", "מוסף", [[45, "מעשה דרבי אמנון"], [46, "קודם המוסף"], [47, "עמידה"], [48, "חזרה"], [49, "סליחות"], [50, "סיום התפילה"]]),
  Y.svc("mincha", "מנחה", [51, [52, "קודם המנחה"], 53, 54, [55, "עמידה"], [56, "חזרה"], [57, "סליחות"]]),
  Y.svc("neila", "נעילה", [59, 60, [61, "עמידה"], [62, "חזרה"], [63, "סליחות"]]), Y.svc("motzei", "מוצאי יום הכיפורים", [64]),
];
Y.done();
const regalim = [
  M.svc("leil", "ליל יום טוב: קידוש ואושפיזין", [[23, "קידוש לליל יום טוב"], [22, "שבעה אושפיזין"], 24, 25, 26]),
  M.svc("amida", "עמידה לערבית, שחרית ומנחה", [[10, "קודם התפילה"], [11, "מזמורי החג"], [12, "עמידה"]]),
  M.svc("hallel", "הלל", [[1, "הלל"]]),
  M.svc("lulav", "נטילת לולב", [[29, "סדר נטילת לולב"], 30]),
  M.svc("torah", "קריאת התורה", [[14, "תפילה להוצאת ספר תורה"], [15, "קריאה לפסח"], [16, "קריאה לשבועות"], [17, "קריאה לסוכות"]]),
  M.svc("tal-geshem", "תיקון הטל והגשם", [18, 19]),
  M.svc("musaf", "מוסף", [[20, "עמידה למוסף"]]),
  M.svc("kiddush", "קידוש היום", [[27, "קידוש היום"], 28]),
  M.svc("hoshanot", "הושענות לחול המועד סוכות", [32, 33, 34, 35, 36, 37]),
  M.svc("leil-hoshana-raba", "ליל הושענא רבה", [39]),
  M.svc("hoshana-raba", "הושענא רבה", [40, 41, 42, 43]),
  M.svc("simchat-torah", "הקפות לשמחת תורה", [45, 46, 47, 48, 49, 50, 51, 52, 53]),
  M.svc("ketuba", "כתובה לחג השבועות", [[87, "כתובה לחג השבועות"]]),
];
const kin = [
  A.svc("leil", "ליל תשעה באב", [[6, { 0: "על נהרות בבל", 3: "אוי כי ירד אש", 4: "האזינו השמים" }], [7, "ערבית"], [8, { 0: "למי אבכה", 1: "מגילת איכה", 6: null, 7: null, 8: null, 9: "ואתה קדוש", 11: null, 12: null, 13: null, 14: null, 15: null, 16: null, 17: null, 18: null, 19: null, 20: null, 21: null, 22: null, 23: "קדיש וברכו", 25: null, 27: null }]]),
  A.svc("yom", "שחרית וקינות", [[10, "דיני שחרית"], [11, { 0: "בחדש החמישי", 5: null, 6: null, 7: null, 8: null, 10: null, 11: null, 12: null, 13: null, 14: null, 15: null, 16: null, 18: null, 19: null, 20: null, 21: null, 22: null, 23: null, 24: null, 25: null, 26: null, 27: "אלה אזכרה", 28: null, 29: null, 30: null, 31: null, 32: null, 34: null }], [12, "קריאת התורה"], [13, "הפטרה"], 14]),
  A.svc("mincha", "מנחה", [[16, "דיני מנחה"], [17, "סיום התפילה"]]),
];
const tzom = [["gedalya", "צום גדליה", 1], ["tevet", "עשרה בטבת", 2], ["esther", "תענית אסתר", 3], ["tammuz", "שבעה עשר בתמוז", 4]].map(([id, name, i]) => A.svc(id, `סליחות ל${name}`, [[i, "סליחות"], [5, "קריאת התורה"]]));
A.done();
const wikiMeta = (p) => ({ title: p.title, url: `https://he.wikisource.org/w/index.php?oldid=${p.revid}` });
fs.writeFileSync("content/siddur/machzor.json", JSON.stringify({ license: "CC BY-SA 4.0", sources: [W_YK, W_MO, W_TA].map(wikiMeta), parts: local }) + "\n");

const sel = (await get(`/api/v3/texts/${encodeURIComponent(SL)}?version=hebrew`)).versions[0];
if (!/public domain/i.test(sel.license)) throw new Error(`רישיון הסליחות: ${sel.license}`);
if (sel.text.length !== 229) throw new Error("מספר הקטעים בסליחות השתנה: לבדוק את החלוקה");
const CUT = [[1, "קמתי באשמורת"], [2, "אשרי יושבי ביתך"], [3, "חצי קדיש"], [4, "בן אדם מה לך נרדם"], [5, "לך ה׳ הצדקה"], [6, "למענך אלהי"], [11, "ה׳ שמעה, ה׳ סלחה"], [12, "שבט יהודה"], [13, "אל מלך יושב"], [15, "רחמנא"], [54, "ויעבור"], [55, "אנשי אמונה אבדו"], [58, "תמהנו מרעות"], [61, "אנחנו בושנו"], [65, "וידוי"], [68, "לה׳ אלהינו הרחמים"], [72, "שמע ישראל"], [78, "בטרם שחקים"], [85, "אחד אלהינו"], [87, "אלהינו שבשמים"], [151, "ברוגז רחם תזכור"], [152, "עננו"], [154, "אדון הסליחות"], [156, "אל רחום שמך"], [163, "ה׳ חננו והקימנו"], [170, "ה׳ עשה למען שמך"], [186, "יה שמע אביוניך"], [192, "אם אפס רובע הקן"], [194, "אל מלך יושב, ויעבור"], [196, "בזכרי על משכבי"], [201, "רחום וחנון"], [202, "לדוד אליך ה׳ נפשי אשא"], [203, "אתאנו לחלות פניך"], [205, "מרנא דבשמיא"], [207, "רחמים פשוטים"], [209, "והושיענו למען שמך"], [221, "אבינו מלכנו"], [223, "שומר ישראל"], [227, "קדיש תתקבל"], [228, "שיר המעלות ממעמקים"], [229, "קדיש יהא שלמא"]];
fs.writeFileSync("content/siddur/selichot.json", JSON.stringify({ title: SL, version: sel.versionTitle, license: sel.license, source: sel.versionSource, parts: CUT.map(([from, name], i) => ({ he: name, x: sel.text.slice(from - 1, (CUT[i + 1]?.[0] ?? 230) - 1) })) }) + "\n");

const WS = "סידור עדות המזרח, מהדורת מרדכי שליח ציבור, ויקיטקסט";
const books = [
  { id: "rosh-hashana", en: RH, he: "מחזור ראש השנה", cover: "MACHZOR", about: "מהתרת נדרים ועד ההבדלה: ערבית, הסימנים, שחרית, סדר התקיעות, מוסף ותשליך.", version: "Machzor Edot HaMizrach for Rosh Hashanah", services: rh },
  { id: "yom-kippur", en: "", he: "מחזור יום הכיפורים", cover: "MACHZOR", about: "כפרות, כל נדרי, חמש התפילות עם הסליחות והפיוטים, ונעילה.", version: WS, url: wikiMeta(W_YK).url, services: yk },
  { id: "shalosh-regalim", en: "", he: "מחזור לשלוש רגלים", cover: "REGALIM", about: "פסח, שבועות וסוכות: קידוש, הלל, לולב והושענות, טל וגשם, הושענא רבה והקפות.", version: WS, url: wikiMeta(W_MO).url, services: regalim },
  { id: "selichot", en: SL, he: "סדר סליחות", cover: "SELICHOT", about: "סליחות לחודש אלול ולעשרת ימי תשובה, ולארבעת הצומות.", version: sel.versionTitle, url: wikiMeta(W_TA).url, services: [{ id: "seder", he: "סדר הסליחות", parts: CUT.map(([n, name]) => [String(n), name]) }, ...tzom] },
  { id: "tisha-beav", en: "", he: "סדר תשעה באב", cover: "KINOT", about: "מגילת איכה והקינות, לליל תשעה באב וליומו.", version: WS, url: wikiMeta(W_TA).url, services: kin },
];
fs.writeFileSync("src/data/machzor.json", JSON.stringify(books, null, 1) + "\n");
console.log(books.map((b) => `${b.he}: ${b.services.length} תפילות, ${b.services.flatMap((s) => s.parts).length} חלקים`).join("\n"));
