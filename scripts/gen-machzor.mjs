// תוכן העניינים של המחזורים, הסליחות ותשעה באב (נוסח עדות המזרח) מתוך Sefaria, אל src/data/machzor.json. הנוסח עצמו נטען חי.
// הסליחות הן נחלת הכלל (Torat Emet), ולכן נשמרות מקומית: content/siddur/selichot.json.  הרצה: node scripts/gen-machzor.mjs
import fs from "node:fs";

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

const RH = "Machzor Rosh Hashanah Edot HaMizrach", YK = "Machzor Yom Kippur Edot HaMizrach", TB = "Seder Tisha B'Av (Edot HaMizrach)", SL = "Selichot Edot HaMizrach";
const rh = group(await shape(RH), [
  ["erev", "ערב ראש השנה", ["Annulment of Vows and Curses", "Eiruv Tavshilin", "Candle Lighting"]], ["mincha-erev", "מנחה לערב ראש השנה", ["Mincha for Erev Rosh Hashana"]], ["arvit", "ערבית", ["Kabbalat Shabbat", "Arvit"]],
  ["leil", "ליל ראש השנה: קידוש וסימנים", ["Nighttime Kiddush", "Seder Rosh Hashana", "Masekhet Rosh Hashana", "Zohar Study for Rosh Hashana Night", "Birkat Hamazon"]], ["shacharit", "שחרית", ["Shacharit"]],
  ["torah", "קריאת התורה", ["Opening of the Ark", "Blessing on the Torah", "Reading of the Torah for the First Day", "Reading of the Torah for the Second Day", "Maftir", "Haftarah for the First Day of Rosh Hashana", "Haftarah for the Second Day of Rosh Hashana", "Blessing after the Haftarah"]],
  ["musaf", "תקיעת שופר ומוסף", ["Sounding of the Shofar", "Unetanneh Tokef", "Musaf"]], ["kiddush", "קידוש היום", ["Daytime Kiddush"]], ["mincha", "מנחה", ["Mincha"]], ["tashlich", "תשליך", ["Tashlich"]], ["motzei", "מוצאי ראש השנה", ["Arvit for Motzei Rosh Hashana", "Havdalah"]],
]);
const yk = group(await shape(YK), [
  ["erev", "ערב יום הכיפורים", ["Kapparot", "Lashes"]], ["mincha-erev", "מנחה לערב יום הכיפורים", ["Mincha for Yom Kippur Eve"]], ["seuda", "סעודה מפסקת וברכת הבנים", ["Seudah HaMafseket", "Candle Lighting", "Blessing the Children"]], ["arvit", "כל נדרי וערבית", ["Arvit"]],
  ["shacharit", "שחרית", ["Shacharit"]], ["musaf", "מוסף", ["Mussaf"]], ["mincha", "מנחה", ["Mincha"]], ["neila", "נעילה", ["Neilah"]], ["motzei", "מוצאי יום הכיפורים", ["Motzei Yom Kippur"]],
]);
// תשעה באב: לקינות אין שם ב-Sefaria, ולכן השם הוא מילות הפתיחה
const names = async (node) => {
  const v = (await get(`/api/v3/texts/${encodeURIComponent(`${TB}, ${node}`)}?version=hebrew`)).versions[0].text;
  return v.map((c, i) => {
    const line = [c].flat(3).map(bare).find((x) => x && !/^(יש אומרים|במוצאי שבת|אין מכתירים|מוצאים את)/.test(x)) ?? "";
    const words = line.split(/[.,:?]/)[0].split(" ");
    return [`${node} ${i + 1}`, /^יתגדל/.test(line) ? "קדיש" : words.slice(0, 5).join(" ").replace(/יהוה/g, "ה׳").replace(/\(.*?\) /, "").trim()];
  });
};
const tb = await shape(TB), night = await names("Tisha B'Av Night"), day = await names("Tisha B'Av Day");
const named = { "Tisha B'Av Day 1": "שחרית של תשעה באב", "Tisha B'Av Day 29": "הוצאת ספר התורה", "Tisha B'Av Day 32": "קריאת התורה וסיום התפילה" };
const kin = [
  { id: "leil", he: "ליל תשעה באב", parts: tb.filter((p) => p.ref.includes("Night")).flatMap((p) => (p.ref === "Tisha B'Av Night" ? night : [[p.ref, p.he.split(", ").at(-1)]])) },
  { id: "yom", he: "יום תשעה באב", parts: day.map(([r, n]) => [r, named[r] ?? n]) },
];

const sel = (await get(`/api/v3/texts/${encodeURIComponent(SL)}?version=hebrew`)).versions[0];
if (!/public domain/i.test(sel.license)) throw new Error(`רישיון הסליחות: ${sel.license}`);
if (sel.text.length !== 229) throw new Error("מספר הקטעים בסליחות השתנה: לבדוק את החלוקה");
const CUT = [[1, "קמתי באשמורת"], [2, "אשרי יושבי ביתך"], [3, "חצי קדיש"], [4, "בן אדם מה לך נרדם"], [5, "לך ה׳ הצדקה"], [6, "למענך אלהי"], [11, "ה׳ שמעה, ה׳ סלחה"], [12, "שבט יהודה"], [13, "אל מלך יושב"], [15, "רחמנא"], [54, "ויעבור"], [55, "אנשי אמונה אבדו"], [58, "תמהנו מרעות"], [61, "אנחנו בושנו"], [65, "וידוי"], [68, "לה׳ אלהינו הרחמים"], [72, "שמע ישראל"], [78, "בטרם שחקים"], [85, "אחד אלהינו"], [87, "אלהינו שבשמים"], [151, "ברוגז רחם תזכור"], [152, "עננו"], [154, "אדון הסליחות"], [156, "אל רחום שמך"], [163, "ה׳ חננו והקימנו"], [170, "ה׳ עשה למען שמך"], [186, "יה שמע אביוניך"], [192, "אם אפס רובע הקן"], [194, "אל מלך יושב, ויעבור"], [196, "בזכרי על משכבי"], [201, "רחום וחנון"], [202, "לדוד אליך ה׳ נפשי אשא"], [203, "אתאנו לחלות פניך"], [205, "מרנא דבשמיא"], [207, "רחמים פשוטים"], [209, "והושיענו למען שמך"], [221, "אבינו מלכנו"], [223, "שומר ישראל"], [227, "קדיש תתקבל"], [228, "שיר המעלות ממעמקים"], [229, "קדיש יהא שלמא"]];
fs.writeFileSync("content/siddur/selichot.json", JSON.stringify({ title: SL, version: sel.versionTitle, license: sel.license, source: sel.versionSource, parts: CUT.map(([from, name], i) => ({ he: name, x: sel.text.slice(from - 1, (CUT[i + 1]?.[0] ?? 230) - 1) })) }) + "\n");

const books = [
  { id: "rosh-hashana", en: RH, he: "מחזור ראש השנה", cover: "MACHZOR", about: "מהתרת נדרים ועד ההבדלה: ערבית, הסימנים, שחרית, סדר התקיעות, מוסף ותשליך.", version: "Machzor Edot HaMizrach for Rosh Hashanah", services: rh },
  { id: "yom-kippur", en: YK, he: "מחזור יום הכיפורים", cover: "MACHZOR", about: "כפרות, כל נדרי, חמש התפילות עם הסליחות והפיוטים, ונעילה.", version: "Wikisource", services: yk },
  { id: "selichot", en: SL, he: "סדר סליחות", cover: "SELICHOT", about: "סליחות לחודש אלול ולעשרת ימי תשובה.", version: sel.versionTitle, services: [{ id: "seder", he: "סדר הסליחות", parts: CUT.map(([n, name]) => [String(n), name]) }] },
  { id: "tisha-beav", en: TB, he: "סדר תשעה באב", cover: "KINOT", about: "מגילת איכה והקינות, לליל תשעה באב וליומו.", version: "Seder Tisha B'Av - Kollel Ohr Haemet", services: kin },
];
fs.writeFileSync("src/data/machzor.json", JSON.stringify(books, null, 1) + "\n");
console.log(books.map((b) => `${b.he}: ${b.services.length} תפילות, ${b.services.flatMap((s) => s.parts).length} חלקים`).join("\n"));
