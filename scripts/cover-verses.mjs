// הפסוקים שסביב העיגול בכריכות הספרים. הניקוד נלקח מ-Sefaria, והסקריפט נעצר אם המילים אינן כלשון הפסוק.
// הרצה: node scripts/cover-verses.mjs  → src/data/cover-verses.json
import fs from "node:fs";
const V = {
  ys: ["Joshua 1:8", "לא ימוש ספר התורה הזה מפיך"], sb: ["II Samuel 22:2", "ה׳ סלעי ומצדתי ומפלטי לי"],
  ma: ["I Kings 2:12", "ושלמה ישב על כסא דוד אביו"], mb: ["II Kings 2:11", "ויעל אליהו בסערה השמים"],
  sa: ["I Samuel 3:10", "דבר כי שמע עבדך"], is: ["Isaiah 6:3", "קדוש קדוש קדוש ה׳ צבאות"],
  ho: ["Hosea 2:21", "וארשתיך לי לעולם"], jl: ["Joel 3:1", "אשפוך את רוחי על כל בשר"], am: ["Amos 5:24", "ויגל כמים משפט וצדקה כנחל איתן"], ob: ["Obadiah 1:21", "והיתה לה׳ המלוכה"],
  jn: ["Jonah 1:9", "ואת ה׳ אלהי השמים אני ירא"], mi: ["Micah 6:8", "עשות משפט ואהבת חסד והצנע לכת"], na: ["Nahum 2:1", "הנה על ההרים רגלי מבשר"], pr: ["Proverbs 1:1", "משלי שלמה בן דוד מלך ישראל"], hb: ["Habakkuk 2:4", "וצדיק באמונתו יחיה"],
  zp: ["Zephaniah 3:9", "לקרא כלם בשם ה׳ לעבדו שכם אחד"], hg: ["Haggai 2:9", "גדול יהיה כבוד הבית הזה"], zc: ["Zechariah 4:6", "לא בחיל ולא בכח כי אם ברוחי"], ml: ["Malachi 3:24", "והשיב לב אבות על בנים"],
  ne: ["Nehemiah 2:20", "אלהי השמים הוא יצליח לנו"], ca: ["I Chronicles 29:11", "לך ה׳ הגדלה והגבורה והתפארת"],
};
const bare = (s) => s.replace(/[\u0591-\u05c7]/g, "").replace(/[^א-ת׳ ]/g, "");
const key = (s) => bare(s).replace(/[וי]/g, "");
const out = {};
for (const [code, [ref, want]] of Object.entries(V)) {
  const get = () => fetch(`https://www.sefaria.org/api/v3/texts/${encodeURIComponent(ref)}?version=hebrew`);
  let res = await get();
  while (res.status === 429) {
    await new Promise((r) => setTimeout(r, 1000 * (Number(res.headers.get("retry-after")) || 10)));
    res = await get();
  }
  if (!res.ok) throw new Error(`${ref} ${res.status}`);
  const raw = (await res.json()).versions[0].text.replace(/<[^>]+>/g, "").replace(/&[a-z]+;|\{[פס]\}/g, " ").replace(/[\u0591-\u05af\u05bd\u05c0\u05c3\u034f]/g, "").replace(/\u05be/g, " ")
    .replace(/ל?י[\u05b0-\u05bc]*ה[\u05b0-\u05bc]*ו[\u05b0-\u05bc]*ה[\u05b0-\u05bc]*/g, (m) => (m.startsWith("ל") ? "לַה׳" : "ה׳"));
  const words = raw.split(/\s+/).filter(Boolean), w = want.split(" ");
  const at = words.findIndex((_, i) => w.every((x, j) => words[i + j] && key(words[i + j]) === key(x)));
  if (at < 0) throw new Error(`${ref}: "${want}" אינו לשון הפסוק: ${bare(raw)}`);
  out[code] = words.slice(at, at + w.length).join(" ").replace(/\u05c7/g, "\u05b8").replace(/[^\u05b0-\u05c7א-ת׳ ]/g, "");
  console.log(ref, out[code]);
}
fs.writeFileSync("src/data/cover-verses.json", JSON.stringify(out, null, 1) + "\n");
