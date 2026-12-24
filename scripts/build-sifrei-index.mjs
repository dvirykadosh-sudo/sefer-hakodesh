// מפתחות לספרי הקודש: מאמרים לפי נושא, מפרשים, ופסוק ← מאמרים. הרצה מתיקיית app: node scripts/build-sifrei-index.mjs
import fs from "fs";
const D = "content/library/";
const L = (f) => JSON.parse(fs.readFileSync(D + f + ".json", "utf8"));
const books = L("index").sections.flatMap((s) => s.books);
const THEMES = {
  emuna: ["אמונה וביטחון", ["אמונה", "ביטחון", "בטחון", "השגחה", "מאמין", "להאמין"]],
  tefila: ["תפילה", ["תפילה", "תפלה", "להתפלל", "תפילת", "תפלת", "זעקה", "תחינה"]],
  tshuva: ["תשובה וכפרה", ["תשובה", "חרטה", "כפרה", "וידוי", "סליחה", "מחילה", "חטא"]],
  tora: ["לימוד תורה", ["לימוד", "ללמוד", "תלמוד תורה", "עמל", "דברי תורה", "חכמים", "ספר התורה"]],
  midot: ["תיקון המידות", ["גאווה", "ענווה", "כעס", "קנאה", "מידות", "שפלות", "סבלנות", "יראת"]],
  chesed: ["צדקה וחסד", ["צדקה", "חסד", "עני", "גמילות", "נדיבות", "רחמים"]],
  mishpat: ["משפט וצדק", ["משפט", "צדק", "שופט", "דיין", "עושק", "גזל", "יושר"]],
  lashon: ["כוח הדיבור", ["לשון", "דיבור", "שתיקה", "נדר", "שבועה", "רכילות"]],
  manhigut: ["הנהגה ומלכות", ["מלך", "מנהיג", "הנהגה", "מלכות", "רועה", "שלטון"]],
  bayit: ["בית ומשפחה", ["אשה", "בנים", "חינוך", "אבות", "שלום בית", "זיווג", "אב ואם"]],
  galut: ["גלות וגאולה", ["גלות", "גאולה", "משיח", "קיבוץ", "חורבן", "נחמה", "אחרית הימים"]],
  mikdash: ["מקדש וקדושה", ["מקדש", "קרבן", "קרבנות", "כהן", "משכן", "קדושה", "כהנים"]],
  eretz: ["ארץ ישראל וירושלים", ["ארץ ישראל", "ירושלים", "ציון", "נחלה", "הארץ"]],
  shabbat: ["שבת ומועדים", ["שבת", "פסח", "סוכות", "שבועות", "מועד", "יום הכיפורים", "ראש השנה"]],
  milchama: ["גבורה ומלחמה", ["מלחמה", "גבורה", "אויב", "ניצחון", "נצחון", "חרב"]],
  nevua: ["נבואה ונביאים", ["נבואה", "נביא", "חזון", "מראה", "שליחות"]],
};
const MEF = ["רש״י", "רד״ק", "מלבי״ם", "מצודת דוד", "מצודת ציון", "אברבנאל", "רלב״ג", "אבן עזרא", "רמב״ם", "רמב״ן", "אלשיך", "זוהר", "ילקוט שמעוני", "תרגום יונתן", "אונקלוס", "אור החיים", "מהר״ל", "כלי יקר", "ספורנו", "רבנו בחיי", "מהרש״א", "אור זרוע", "שפת אמת", "בעל הטורים", "רשב״ם", "מדרש תנחומא", "בראשית רבה", "ויקרא רבה", "שיר השירים רבה"];
const count = (s, w) => { let n = 0, i = -1; while ((i = s.indexOf(w, i + 1)) >= 0) n++; return n; };
const runs = L("verse-runs");
const essays = [], mef = {}, vi = {};
for (const b of books) {
  const d = L(b.code);
  const verses = fs.existsSync(`${D}verses/${b.code}.json`) ? JSON.parse(fs.readFileSync(`${D}verses/${b.code}.json`, "utf8")) : {};
  const units = d.parashot.length ? d.parashot.map((p) => ({ id: p.id, items: p.items })) : d.chapters.map((c) => ({ id: String(c.ch), items: [c] }));
  for (const u of units) {
    let n = 0, cur = null;
    const mc = {};
    for (const it of u.items) for (const bl of it.blocks) {
      const at = n++;
      if (bl.t === "h2") {
        cur = bl.essay ? { c: b.code, u: u.id, h: it.ch, i: at, t: bl.x, m: "", w: 0, x: "" } : null;
        if (cur) essays.push(cur);
      } else if (cur) {
        cur.w += bl.x.split(/\s+/).length;
        cur.x += (bl.t === "h3" ? (bl.x + " ").repeat(2) : bl.x) + " ";
        if (bl.t === "msg") cur.m = bl.x;
      }
      const plain = bl.x.replace(/[֑-ֽֿ-ׇ]/g, "").replace(/(\S)"(\S)/g, "$1״$2");
      for (const m of MEF) { const k = count(plain, m); if (k) mc[m] = (mc[m] || 0) + k; }
      for (const r of runs[`${b.code}/${u.id}/${at}`] ?? []) {
        const [c, ch, v] = r.split(".");
        const s = ((vi[`${c}.${ch}`] ??= {})[parseInt(v)] ??= []);
        const ref = `${b.code}/${u.id}/${cur ? cur.i : at}`;
        if (!s.includes(ref)) s.push(ref);
      }
      for (const q of bl.x.matchAll(/«([^»]{6,400})»|״([^״]{6,300})״/g)) {
        const r = verses[q[1] ?? q[2]];
        if (!r) continue;
        const [c, ch, v] = r.split(".");
        const s = ((vi[`${c}.${ch}`] ??= {})[parseInt(v)] ??= []);
        const ref = `${b.code}/${u.id}/${cur ? cur.i : at}`;
        if (!s.includes(ref)) s.push(ref);
      }
    }
    for (const [m, k] of Object.entries(mc)) (mef[m] ??= []).push([b.code, u.id, k]);
  }
}
for (const e of essays) {
  let best = "", bs = 0;
  for (const [id, [, ws]] of Object.entries(THEMES)) {
    const title = e.t + " " + e.t + " " + e.m;
    const sc = ws.reduce((n, w) => n + count(title, w) * 6 + count(e.x, w), 0) / Math.sqrt(ws.length);
    if (sc > bs) { bs = sc; best = id; }
  }
  e.th = bs >= 2 ? best : "";
  delete e.x;
}
for (const m of Object.keys(mef)) mef[m].sort((a, b) => b[2] - a[2]);
fs.writeFileSync(D + "essays.json", JSON.stringify({ themes: Object.fromEntries(Object.entries(THEMES).map(([k, v]) => [k, v[0]])), essays }));
fs.writeFileSync(D + "mefarshim.json", JSON.stringify(mef));
fs.writeFileSync(D + "verse-index.json", JSON.stringify(vi));
const th = {}; for (const e of essays) th[e.th] = (th[e.th] || 0) + 1;
console.log(essays.length, "מאמרים", th, Object.fromEntries(Object.entries(mef).map(([k, v]) => [k, v.length])), Object.values(vi).reduce((n, x) => n + Object.keys(x).length, 0), "פסוקים");
