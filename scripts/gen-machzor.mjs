// תוכן העניינים של המחזורים, הסליחות ותשעה באב (נוסח עדות המזרח), אל src/data/machzor.json.
// נשמרים מקומית: ויקיטקסט (CC BY-SA 4.0) ב-content/siddur/machzor.json, והסליחות (Torat Emet, נחלת הכלל) ב-selichot.json.
// מפתח sid:<קבוצה>:<מספר> הוא חלק מהסידור (edot-hamizrach.json). הדלקת נרות של ראש השנה, שאין לה מקור פתוח, נטענת מ-Sefaria.  הרצה: node scripts/gen-machzor.mjs
import fs from "node:fs";
import { plain, mishnaPage, wikiPage } from "./wikisource-siddur.mjs";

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

const RH = "Machzor Rosh Hashanah Edot HaMizrach", SL = "Selichot Edot HaMizrach";

// הכול מוויקיטקסט (CC BY-SA 4.0), נשמרים מקומית ונפתחים מיד
const [W_YK, W_MO, W_TA, W_RH, W_BR] = await Promise.all(["סדר יום הכיפורים", "סדר מועדים וזמנים", "סדר חמש תעניות", "סדר ראש השנה", "סדר הברכות"].map(wikiPage));
const MISHNA = await mishnaPage("ראש השנה", 4);
const local = {};
const opening = (x) => {
  const line = plain(x.replace(/<small>(?:(?!<small>).)*?<\/small>/g, (m) => (plain(m).length < 60 ? " " : m))).replace(/^\s*(יש אומרים|במוצאי שבת אומרים|במוצאי שבת יש מוסיפים|יש מוסיפים|אין אומרים קינה זו במוצאי שבת)\s*/, "");
  return /^יתגדל/.test(line) ? "קדיש" : line.split(/[.,:?]/)[0].split(" ").slice(0, 5).join(" ").replace(/יאהדונהי/g, "").replace(/יהוה/g, "ה׳").replace(/\(.*?\) /, "").replace(/ {2,}/g, " ").trim();
};
/** תפילה מתוך דף: i הוא מספר הכותרת, או [i, שם], או [i, { מהפסקה: שם או null לשם מהפתיחה }] לחלק שיש בו כמה פיוטים */
const wiki = (key, page) => {
  const used = new Set();
  const svc = (id, name, list) => ({ id, he: name, parts: list.flatMap((it) => {
    if (it.key) return [[it.key, it.he]];
    const [i, how, end] = Array.isArray(it) ? it : [it];
    const p = page.parts[i];
    used.add(i);
    const put = (k, name, x) => { local[k] = x; return [k, name]; };
    if (how && typeof how === "object") { const at = Object.keys(how).map(Number); return at.map((a, n) => { const x = p.x.slice(a, at[n + 1] ?? end); return put(`${key}${i}.${a}`, how[a] ?? opening(x[0]), x); }); }
    return [put(`${key}${i}`, how ?? p.title.replace(/ \([^)]*\)$/, ""), p.x)];
  }) });
  const done = (skip = []) => { const left = page.parts.filter((p, i) => p.x.length && !used.has(i) && !skip.includes(i)); if (left.length) throw new Error(`נשארו: ${left.map((p) => p.title)}`); };
  return { svc, done };
};
const Y = wiki("yk", W_YK), M = wiki("mo", W_MO), R = wiki("rh", W_RH), A = wiki("ta", W_TA);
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

/** חלק שכבר שמור בסידור: sid:<קבוצה>:<מספר> (אותה מהדורה, ולכן הוראות כמו "מתפללים כמו בשבת" מפנות אליו) */
const SID = JSON.parse(fs.readFileSync("content/siddur/edot-hamizrach.json", "utf8")).groups;
const sid = (g, n, name) => { const p = SID.find((x) => x.id === g)?.parts[n]; if (!p) throw new Error(`אין בסידור ${g} ${n}`); return { key: `sid:${g}:${n}`, he: name ?? p.he.replace(/"/g, "״") }; };
const dawn = () => [sid("preparatory-prayers", 0), sid("preparatory-prayers", 1), sid("preparatory-prayers", 2), sid("weekday-shacharit", 0), sid("weekday-shacharit", 1), sid("weekday-shacharit", 3), sid("weekday-shacharit", 4, "עקידה וקרבנות"), sid("weekday-shacharit", 5), sid("weekday-shacharit", 6), sid("shabbat-shacharit", 0, "מזמורי שבת ויום טוב")];
const morning = () => [sid("shabbat-shacharit", 1, "פסוקי דזמרה ונשמת"), sid("shabbat-shacharit", 2, "קריאת שמע וברכותיה")];

/** יום טוב אחד מתחילתו ועד סופו. psalm: מזמור החג, מתוך המזמורים שבמהדורה */
const chag = (id, g, psalm, x) => {
  const mizmor = [11, { [psalm]: "מזמור החג" }, psalm + 1];
  const day = (part, he, list) => ({ ...M.svc(`${id}-${part}`, he, list), g });
  return [
    ...(x.erev ? [day("erev", x.erev[0], x.erev[1])] : []),
    day("arvit", "ערבית", [[10, "קודם התפילה"], mizmor, sid("shabbat-arvit", 0), sid("shabbat-arvit", 1, "קריאת שמע וברכותיה"), [12, "עמידה"], sid("shabbat-arvit", 3)]),
    ...x.leil.map(([part, he, list]) => day(part, he, list)),
    day("shacharit", "שחרית והלל", [...dawn(), mizmor, ...morning(), [12, "עמידה"], ...(x.lulav ? [[29, "סדר נטילת לולב"], [30, "נטילת לולב בשבת"]] : []), [1, "הלל"]]),
    day("torah", "קריאת התורה", [sid("shabbat-shacharit", 3), [14, "תפילה להוצאת ספר תורה"], ...x.torah, sid("shabbat-shacharit", 7)]),
    ...(x.after ?? []).map(([part, he, list]) => day(part, he, list)),
    day("musaf", x.rain ? `${x.rain[1]} ומוסף` : "מוסף", [...(x.rain ? [x.rain] : []), [20, "עמידה"], sid("shabbat-mussaf", 1), sid("shabbat-mussaf", 2)]),
    day("kiddush", "קידוש היום", [[27, "קידוש היום"], ...(x.kiddush ?? [])]),
    day("mincha", "מנחה", [sid("shabbat-mincha", 0), sid("shabbat-mincha", 1), [12, "עמידה"], sid("shabbat-mincha", 3)]),
    ...(x.end ?? []).map(([part, he, list]) => day(part, he, list)),
    day("motzei", "מוצאי החג: הבדלה", [sid("havdalah", 1)]),
  ];
};
const eruv = { key: "br1", he: "עירוב תבשילין" };
local.br1 = W_BR.parts[1].x;
const leil = [23, "קידוש לליל יום טוב"];
const regalim = [
  ...chag("pesach", "פסח", 0, { erev: ["ערב פסח: בדיקת חמץ וביעורו", [70, 71, eruv]], leil: [["seder", "ליל הסדר: ההגדה", [73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86]]], torah: [[15, "סדר הקריאות לפסח"]], rain: [18, "תיקון הטל"] }),
  ...chag("shavuot", "שבועות", 1, { erev: ["ערב שבועות", [eruv]], leil: [["leil", "ליל שבועות: קידוש", [leil, 26]]], torah: [[16, "סדר הקריאות לשבועות"], [87, "כתובה לחג השבועות"]] }),
  ...chag("sukkot", "סוכות", 2, { erev: ["ערב סוכות", [eruv]], lulav: true, leil: [["leil", "ליל סוכות: אושפיזין וקידוש", [[22, "שבעה אושפיזין"], leil, 24]]], torah: [[17, "סדר הקריאות לסוכות"]], after: [["hoshanot", "הושענות", [32, 33, 34, 35, 36, 37]]], kiddush: [28],
    end: [["leil-hoshana-raba", "ליל הושענא רבה", [39]], ["hoshana-raba", "הושענא רבה", [40, 41, 42, 43]]] }),
  ...chag("simchat-torah", "שמיני עצרת ושמחת תורה", 3, { leil: [["leil", "ליל שמחת תורה: קידוש", [leil, 25]], ["hakafot", "הקפות", [45, 46, 47, 48, 49, 50, 51, 52, 53]]], torah: [[17, "סדר הקריאות לסוכות ולשמיני עצרת"]], rain: [19, "תיקון הגשם"] }),
];
const moadim = [
  M.svc("rosh-chodesh", "ראש חודש", [[0, "סדר ראש חודש"], [1, "הלל"], [2, "קריאת התורה"], 3, 4, [5, "עמידה למוסף"], 6, 7, 8, [9, "עמידה למוסף של שבת וראש חודש"]]),
  M.svc("chanukah", "חנוכה", [[55, "סדר הדלקת הנרות"], [56, "תפילת שחרית"]]),
  M.svc("tu-bishvat", "ט״ו בשבט", [57]),
  M.svc("purim", "פורים", [59, 60, 61, 62, 63, 64, 65]),
  M.svc("nisan", "חודש ניסן", [67, 68, 69]),
];
M.done();
// נאמר בימים הנוראים, ומודפס במהדורה בשחרית של יום הכיפורים
const ADERET = Y.svc("", "", [[33, { 0: "האדרת והאמונה" }, 1]]).parts.map(([key, he]) => ({ key, he }));
const rh = [
  R.svc("erev", "ערב ראש השנה", [1, 2, eruv, { key: "Candle Lighting", he: "הדלקת נרות" }]),
  R.svc("mincha-erev", "מנחה לערב ראש השנה", [sid("weekday-mincha", 0), sid("weekday-mincha", 1), sid("weekday-mincha", 3)]),
  R.svc("arvit", "ערבית", [sid("kabbalat-shabbat", 0, "קבלת שבת, כשחל בשבת"), [3, "פיוטים ומזמור"], [4, "קריאת שמע וברכותיה"], [5, "עמידה"], [6, "סיום התפילה"]]),
  R.svc("leil", "סדר ליל ראש השנה", [[7, "קידוש ליל ראש השנה"], 8, { key: "mrh", he: "משנה, מסכת ראש השנה" }, 10, sid("post-meal-blessing", 0), sid("al-hamihya", 0)]),
  R.svc("shacharit", "שחרית", [...dawn(), ...ADERET, [11, "מזמור לראש השנה"], ...morning(), [15, "עמידה"], [12, "הפיוטים"], 13, 14]),
  R.svc("torah", "קריאת התורה", [17, 18, [19, "הפטרה"], 20, { key: "Shacharit, Opening of the Ark", he: "נוסח נוסף לפתיחת ההיכל" }]),
  R.svc("musaf", "תקיעת שופר ומוסף", [21, [22, "ונתנה תוקף, רבי אמנון"], [23, "קודם המוסף"], [24, "עמידה"], [25, "סיום התפילה"]]),
  R.svc("kiddush", "קידוש היום", [[26, "קידוש היום"]]),
  R.svc("mincha", "מנחה", [[27, "סדר המנחה"], sid("shabbat-mincha", 0), sid("shabbat-mincha", 1), [28, "עמידה"], [29, "סיום התפילה"], { key: "ta6.4", he: "פרשת האזינו, לקריאה בשבת" }, { key: "Mincha, Avinu Malkenu", he: "אבינו מלכנו, נוסח נוסף" }, 31]),
  R.svc("tashlich", "תשליך", [[30, "תשליך"]]),
  R.svc("motzei", "מוצאי ראש השנה", [[32, "ערבית והבדלה"], sid("havdalah", 1)]),
];
local.mrh = [...W_RH.parts[9].x, ...MISHNA];
R.done([0, 9]); // 0: הסליחות של המהדורה; באתר יש סדר סליחות מלא משלו
const kin = [
  A.svc("leil", "ליל תשעה באב", [[6, { 0: "על נהרות בבל", 3: "אוי כי ירד אש", 4: "האזינו השמים" }], [7, "ערבית"], [8, { 0: "למי אבכה", 1: "מגילת איכה", 6: null, 7: null, 8: null, 9: "ואתה קדוש", 11: null, 12: null, 13: null, 14: null, 15: null, 16: null, 17: null, 18: null, 19: null, 20: null, 21: null, 22: null, 23: "קדיש וברכו", 25: null, 27: null }]]),
  A.svc("yom", "שחרית וקינות", [[10, "דיני שחרית"], [11, { 0: "בחדש החמישי", 5: null, 6: null, 7: null, 8: null, 10: null, 11: null, 12: null, 13: null, 14: null, 15: null, 16: null, 18: null, 19: null, 20: null, 21: null, 22: null, 23: null, 24: null, 25: null, 26: null, 27: "אלה אזכרה", 28: null, 29: null, 30: null, 31: null, 32: null, 34: null }], [12, "קריאת התורה"], [13, "הפטרה"], 14]),
  A.svc("mincha", "מנחה", [[16, "דיני מנחה"], [17, "סיום התפילה"]]),
];
const tzom = [["gedalya", "צום גדליה", 1], ["tevet", "עשרה בטבת", 2], ["esther", "תענית אסתר", 3], ["tammuz", "שבעה עשר בתמוז", 4]].map(([id, name, i]) => A.svc(id, `סליחות ל${name}`, [[i, "סליחות"], [5, "קריאת התורה"]]));
A.done();
// הדבקות וטעויות הקלדה במקור, שהתגלו בהשוואה של כל הפסוקים לתנ״ך ובהשוואה בין מהדורות
const FIX = [["אַפְנִּין","אַנְפִּין"],["וְלֹֽא־תָתֻ֜רוּ","וְלֹֽא־תָת֜וּרוּ"],["יוְנָתַתִּ֧י","וְנָתַתִּ֧י"],["נ֥וֹבָּ֭עֶרֶב","נ֥וֹ בָּ֭עֶרֶב"],["מְּאֹ֑דה֖וֹד","מְּאֹ֑ד ה֖וֹד"],["רִ֫נָּ֥האָ֭ז","רִ֫נָּ֥ה אָ֭ז"],["לָ֫קָ֥חעֹֽשֵׂה","לָ֫קָ֥ח עֹֽשֵׂה"]];
for (const [a, b] of FIX) for (const k in local) local[k] = local[k].map((x) => x.split(a).join(b));
const wikiMeta = (p) => ({ title: p.title, url: `https://he.wikisource.org/w/index.php?oldid=${p.revid}` });
fs.writeFileSync("content/siddur/machzor.json", JSON.stringify({ license: "CC BY-SA 4.0", sources: [W_YK, W_MO, W_TA, W_RH, W_BR].map(wikiMeta), parts: local }) + "\n");

const sel = (await get(`/api/v3/texts/${encodeURIComponent(SL)}?version=hebrew`)).versions[0];
if (!/public domain/i.test(sel.license)) throw new Error(`רישיון הסליחות: ${sel.license}`);
if (sel.text.length !== 229) throw new Error("מספר הקטעים בסליחות השתנה: לבדוק את החלוקה");
const CUT = [[1, "קמתי באשמורת"], [2, "אשרי יושבי ביתך"], [3, "חצי קדיש"], [4, "בן אדם מה לך נרדם"], [5, "לך ה׳ הצדקה"], [6, "למענך אלהי"], [11, "ה׳ שמעה, ה׳ סלחה"], [12, "שבט יהודה"], [13, "אל מלך יושב"], [15, "רחמנא"], [54, "ויעבור"], [55, "אנשי אמונה אבדו"], [58, "תמהנו מרעות"], [61, "אנחנו בושנו"], [65, "וידוי"], [68, "לה׳ אלהינו הרחמים"], [72, "שמע ישראל"], [78, "בטרם שחקים"], [85, "אחד אלהינו"], [87, "אלהינו שבשמים"], [151, "ברוגז רחם תזכור"], [152, "עננו"], [154, "אדון הסליחות"], [156, "אל רחום שמך"], [163, "ה׳ חננו והקימנו"], [170, "ה׳ עשה למען שמך"], [186, "יה שמע אביוניך"], [192, "אם אפס רובע הקן"], [194, "אל מלך יושב, ויעבור"], [196, "בזכרי על משכבי"], [201, "רחום וחנון"], [202, "לדוד אליך ה׳ נפשי אשא"], [203, "אתאנו לחלות פניך"], [205, "מרנא דבשמיא"], [207, "רחמים פשוטים"], [209, "והושיענו למען שמך"], [221, "אבינו מלכנו"], [223, "שומר ישראל"], [227, "קדיש תתקבל"], [228, "שיר המעלות ממעמקים"], [229, "קדיש יהא שלמא"]];
fs.writeFileSync("content/siddur/selichot.json", JSON.stringify({ title: SL, version: sel.versionTitle, license: sel.license, source: sel.versionSource, parts: CUT.map(([from, name], i) => ({ he: name, x: sel.text.slice(from - 1, (CUT[i + 1]?.[0] ?? 230) - 1) })) }) + "\n");

const WS = "סידור עדות המזרח, מהדורת מרדכי שליח ציבור, ויקיטקסט";
const books = [
  { id: "rosh-hashana", en: RH, he: "מחזור ראש השנה", cover: "MACHZOR", about: "מהתרת נדרים ועד ההבדלה: ערבית, הסימנים, שחרית, סדר התקיעות, מוסף ותשליך.", version: WS, url: wikiMeta(W_RH).url, services: rh },
  { id: "yom-kippur", en: "", he: "מחזור יום הכיפורים", cover: "MACHZOR", about: "כפרות, כל נדרי, חמש התפילות עם הסליחות והפיוטים, ונעילה.", version: WS, url: wikiMeta(W_YK).url, services: yk },
  { id: "shalosh-regalim", en: "", he: "מחזור לשלוש רגלים", cover: "REGALIM", about: "כל חג לפי הסדר, מערב החג ועד ההבדלה: ערבית, קידוש, שחרית והלל, קריאת התורה, מוסף ומנחה. גם ההגדה, טל וגשם, לולב, הושענות והקפות.", version: WS, url: wikiMeta(W_MO).url, services: regalim },
  { id: "moadim", en: "", he: "חנוכה, פורים ומועדי השנה", cover: "SIDDUR", about: "ראש חודש, חנוכה, ט״ו בשבט, פורים וחודש ניסן.", version: WS, url: wikiMeta(W_MO).url, services: moadim },
  { id: "selichot", en: SL, he: "סדר סליחות", cover: "SELICHOT", about: "סליחות לחודש אלול ולעשרת ימי תשובה, ולארבעת הצומות.", version: sel.versionTitle, url: wikiMeta(W_TA).url, services: [{ id: "seder", he: "סדר הסליחות", parts: CUT.map(([n, name]) => [String(n), name]) }, ...tzom] },
  { id: "tisha-beav", en: "", he: "סדר תשעה באב", cover: "KINOT", about: "מגילת איכה והקינות, לליל תשעה באב וליומו.", version: WS, url: wikiMeta(W_TA).url, services: kin },
];
fs.writeFileSync("src/data/machzor.json", JSON.stringify(books, null, 1) + "\n");
console.log(books.map((b) => `${b.he}: ${b.services.length} תפילות, ${b.services.flatMap((s) => s.parts).length} חלקים`).join("\n"));
