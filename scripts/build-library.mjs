// בונה את ספריית הספרים הכתובים: קורא את ../book (פרקים, שכבות) וכותב content/library/*.json + כריכות ל-public/covers.
// הרצה: node scripts/build-library.mjs   (אין תלות ברשת; sharp מתוך node_modules)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { fixBlocks } from "./library-fixes.mjs";

const BOOK = path.resolve(process.cwd(), "../book");
const OUT = path.resolve(process.cwd(), "content/library");
const COV = path.resolve(process.cwd(), "public/covers");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(COV, { recursive: true });

// [קוד, שם עברי, שם Sefaria, חלק, שם הכרך בכריכות, קוד שני-בעלים (פרקים מפוצלים)]
const SECTIONS = [
  { id: "torah", he: "תורה" },
  { id: "neviim", he: "נביאים" },
  { id: "ketuvim", he: "כתובים" },
];
const BOOKS = [
  ["gn", "בראשית", "Genesis", "torah", "sefer-bereshit", "gq"],
  ["ex", "שמות", "Exodus", "torah", "sefer-shemot", "eq"],
  ["lv", "ויקרא", "Leviticus", "torah", "sefer-vayikra", "lq"],
  ["nu", "במדבר", "Numbers", "torah", "sefer-bamidbar", "nq"],
  ["dt", "דברים", "Deuteronomy", "torah", "sefer-devarim", "dr"],
  ["ys", "יהושע", "Joshua", "neviim", "yehoshua-1"],
  ["sf", "שופטים", "Judges", "neviim", "shoftim-1"],
  ["sa", "שמואל א׳", "I_Samuel", "neviim", "shmuel-a-1", null, ""],
  ["sb", "שמואל ב׳", "II_Samuel", "neviim", "shmuel-b-1"],
  ["ma", "מלכים א׳", "I_Kings", "neviim", "melachim-a-1"],
  ["mb", "מלכים ב׳", "II_Kings", "neviim", "melachim-b-1"],
  ["is", "ישעיהו", "Isaiah", "neviim", "yeshayahu-1"],
  ["jr", "ירמיהו", "Jeremiah", "neviim", "yirmiyahu-1"],
  ["ez", "יחזקאל", "Ezekiel", "neviim", "yechezkel-1"],
  ["ho", "הושע", "Hosea", "neviim", "trei-asar-1"],
  ["jl", "יואל", "Joel", "neviim", "trei-asar-2"],
  ["am", "עמוס", "Amos", "neviim", "trei-asar-3"],
  ["ob", "עובדיה", "Obadiah", "neviim", "trei-asar-4"],
  ["jn", "יונה", "Jonah", "neviim", "trei-asar-5"],
  ["mi", "מיכה", "Micah", "neviim", "trei-asar-6"],
  ["na", "נחום", "Nahum", "neviim", "trei-asar-7"],
  ["hb", "חבקוק", "Habakkuk", "neviim", "trei-asar-8"],
  ["zp", "צפניה", "Zephaniah", "neviim", "trei-asar-9"],
  ["hg", "חגי", "Haggai", "neviim", "trei-asar-10"],
  ["zc", "זכריה", "Zechariah", "neviim", "trei-asar-11"],
  ["ml", "מלאכי", "Malachi", "neviim", "trei-asar-12"],
  ["ps", "תהלים", "Psalms", "ketuvim", "tehillim-1"],
  ["pr", "משלי", "Proverbs", "ketuvim", "mishlei-1"],
  ["jb", "איוב", "Job", "ketuvim", "iyov-1"],
  ["ss", "שיר השירים", "Song_of_Songs", "ketuvim", "shir-hashirim"],
  ["ru", "רות", "Ruth", "ketuvim", "rut"],
  ["lm", "איכה", "Lamentations", "ketuvim", "eicha"],
  ["ec", "קהלת", "Ecclesiastes", "ketuvim", "kohelet"],
  ["es", "אסתר", "Esther", "ketuvim", "esther"],
  ["dn", "דניאל", "Daniel", "ketuvim", "daniel"],
  ["er", "עזרא", "Ezra", "ketuvim", "ezra-nechemya-1"],
  ["ne", "נחמיה", "Nehemiah", "ketuvim", "ezra-nechemya-2"],
  ["ca", "דברי הימים א׳", "I_Chronicles", "ketuvim", "divrei-hayamim-1"],
  ["cb", "דברי הימים ב׳", "II_Chronicles", "ketuvim", "divrei-hayamim-2"],
];

// פרשות: [מזהה (שם קובץ הכריכה), שם עברי, פרק, פסוק התחלה]
const PARASHOT = {
  gn: [["bereshit","בראשית",1,1],["noach","נח",6,9],["lech-lecha","לך לך",12,1],["vayera","וירא",18,1],["chayei-sara","חיי שרה",23,1],["toldot","תולדות",25,19],["vayetze","ויצא",28,10],["vayishlach","וישלח",32,4],["vayeshev","וישב",37,1],["miketz","מקץ",41,1],["vayigash","ויגש",44,18],["vayechi","ויחי",47,28]],
  ex: [["shemot","שמות",1,1],["vaera","וארא",6,2],["bo","בא",10,1],["beshalach","בשלח",13,17],["yitro","יתרו",18,1],["mishpatim","משפטים",21,1],["terumah","תרומה",25,1],["tetzaveh","תצוה",27,20],["ki-tisa","כי תשא",30,11],["vayakhel","ויקהל",35,1],["pekudei","פקודי",38,21]],
  lv: [["vayikra","ויקרא",1,1],["tzav","צו",6,1],["shemini","שמיני",9,1],["tazria","תזריע",12,1],["metzora","מצורע",14,1],["acharei-mot","אחרי מות",16,1],["kedoshim","קדושים",19,1],["emor","אמור",21,1],["behar","בהר",25,1],["bechukotai","בחוקותי",26,3]],
  nu: [["bamidbar","במדבר",1,1],["naso","נשא",4,21],["behaalotcha","בהעלותך",8,1],["shelach","שלח",13,1],["korach","קרח",16,1],["chukat","חוקת",19,1],["balak","בלק",22,2],["pinchas","פינחס",25,10],["matot","מטות",30,2],["masei","מסעי",33,1]],
  dt: [["devarim","דברים",1,1],["vaetchanan","ואתחנן",3,23],["ekev","עקב",7,12],["reeh","ראה",11,26],["shoftim","שופטים",16,18],["ki-tetze","כי תצא",21,10],["ki-tavo","כי תבוא",26,1],["nitzavim","נצבים",29,9],["vayelech","וילך",31,1],["haazinu","האזינו",32,1],["vezot-haberacha","וזאת הברכה",33,1]],
};
const LAST = { gn: 50, ex: 40, lv: 27, nu: 36, dt: 34 };

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r/g, "").split("\n").filter((l) => l.trim());

/** פרק אחד כולל שכבות (extra/lecture/more/midrash) לפני הסיכום — כמו ב-vol.cjs */
function chapterLines(dir, nn) {
  const f = path.join(BOOK, dir, "chapters", `${nn}.txt`);
  if (!fs.existsSync(f)) return null;
  const t = read(f);
  for (const d of ["extra", "lecture", "more", "midrash"]) {
    const x = path.join(BOOK, dir, d, `${nn}.txt`);
    if (fs.existsSync(x)) {
      let k = t.findIndex((l) => l.startsWith("## סיכום"));
      if (k < 0) k = t.length;
      t.splice(k, 0, ...read(x));
    }
  }
  return t;
}

/** שורות → בלוקים: opening, h2, h3, p, msg. מנקה שאריות עריכה ("...") */
function toBlocks(lines, code, ch) {
  let opening = "";
  const blocks = [];
  for (const raw of lines) {
    const l = raw.trim().replace(/(^|[\s"״(«])\*{1,2}([^*\s][^*]*)\*{1,2}/g, "$1$2").replace(/`/g, ""); // הדגשות של Markdown
    if (/^[-*_=]{3,}$/.test(l) || l.startsWith("# ")) continue; // קו מפריד, או כותרת הקובץ
    if (l.startsWith("= ")) { opening = l.slice(2).trim(); continue; }
    if (l.startsWith("## ")) { blocks.push({ t: "h2", x: l.slice(3).replace(/^מאמר[^:]*:\s*/, "").trim(), essay: /^## מאמר/.test(l) }); continue; }
    if (l.startsWith("### ")) { blocks.push({ t: "h3", x: l.slice(4).trim() }); continue; }
    if (l.startsWith("> ")) { blocks.push({ t: "msg", x: l.slice(2).replace(/^המסר:\s*/, "").trim() }); continue; }
    blocks.push({ t: "p", x: l.replace(/^[*•-]\s+/, "") });
  }
  return { opening, blocks: fixBlocks(code, ch, blocks) };
}
const words = (blocks) => blocks.reduce((n, b) => n + b.x.split(/\s+/).length, 0);

async function cover(name, id) {
  // הכריכות של האתר נבנות ב-scripts/gen-covers.mjs; כאן רק ממלאים כריכה שחסרה
  if (fs.existsSync(path.join(COV, `${id}.webp`))) return `/covers/${id}.webp`;
  for (const cand of [`covers/${name}.png`, `covers/chumash/${name}.jpg`, `covers/${name}.jpg`]) {
    const src = path.join(BOOK, cand);
    if (fs.existsSync(src)) {
      const dst = path.join(COV, `${id}.webp`);
      if (!fs.existsSync(dst) || fs.statSync(dst).mtimeMs < fs.statSync(src).mtimeMs) {
        await sharp(src).resize({ width: 520, height: 735, fit: "cover" }).webp({ quality: 78 }).toFile(dst);
      }
      return `/covers/${id}.webp`;
    }
  }
  return null;
}

const index = { generated: new Date().toISOString().slice(0, 10), sections: SECTIONS.map((s) => ({ ...s, books: [] })) };
let totalWords = 0, totalChapters = 0;

for (const [code, he, en, section, coverName, second, dirOverride] of BOOKS) {
  const dir = dirOverride ?? code;
  const torah = section === "torah";
  const book = { code, he, en, section, chapters: [], parashot: [] };
  if (torah) {
    const parts = PARASHOT[code];
    const last = LAST[code];
    parts.forEach(([pid, phe, ch, v], i) => {
      const next = parts[i + 1];
      const endCh = next ? next[2] : last;
      const items = [];
      for (let c = ch; c <= endCh; c++) {
        const nn = String(c).padStart(2, "0");
        let lines;
        let part = "full";
        if (c === ch && v > 1) { lines = chapterLines(second, nn); part = "b"; }
        else if (next && c === endCh && next[3] > 1) { lines = chapterLines(dir, nn); part = "a"; }
        else lines = chapterLines(dir, nn);
        if (c === endCh && next && next[3] === 1 && c !== ch) continue; // הפרק הבא כולו שייך לפרשה הבאה
        if (!lines) continue;
        const { opening, blocks } = toBlocks(lines, code, c);
        items.push({ ch: c, part, opening, blocks });
        totalWords += words(blocks);
        totalChapters++;
      }
      book.parashot.push({ id: pid, he: phe, from: [ch, v], items });
    });
    book.chapters = [];
  } else {
    for (let c = 1; c <= 150; c++) {
      const nn = String(c).padStart(2, "0");
      const lines = chapterLines(dir, nn);
      if (!lines) continue;
      const { opening, blocks } = toBlocks(lines, code, c);
      book.chapters.push({ ch: c, opening, blocks });
      totalWords += words(blocks);
      totalChapters++;
    }
  }
  const covers = {};
  const bookCover = await cover(coverName, `book-${code}`);
  if (torah) for (const p of book.parashot) { const c = await cover(`parashat-${p.id}`, `${code}-${p.id}`); if (c) p.cover = c; }
  book.cover = bookCover;
  fs.writeFileSync(path.join(OUT, `${code}.json`), JSON.stringify(book));
  const sec = index.sections.find((s) => s.id === section);
  sec.books.push({
    code, he, en, cover: bookCover,
    count: torah ? book.parashot.reduce((n, p) => n + p.items.length, 0) : book.chapters.length,
    parashot: torah ? book.parashot.map((p) => ({ id: p.id, he: p.he, cover: p.cover ?? null, from: p.from })) : undefined,
    words: torah ? book.parashot.reduce((n, p) => n + p.items.reduce((m, it) => m + words(it.blocks), 0), 0) : book.chapters.reduce((n, c) => n + words(c.blocks), 0),
  });
}
// קובצי PDF (public/pdf, נוצרו מ-book/final/merged ע״י book/pdfall.sh)
const PDF = path.resolve(process.cwd(), 'public/pdf');
const have = fs.existsSync(PDF) ? Object.fromEntries(fs.readdirSync(PDF).filter((f) => f.endsWith('.pdf')).map((f) => [f.slice(0, -4), fs.statSync(path.join(PDF, f)).size])) : {};
const VOL = {
  ys: ['yehoshua-1', 'yehoshua-2'], sf: ['shoftim-1', 'shoftim-2'], sa: ['shmuel-a-1', 'shmuel-a-2', 'shmuel-a-3'], sb: ['shmuel-b-1', 'shmuel-b-2', 'shmuel-b-3'],
  ma: ['melachim-1', 'melachim-2', 'melachim-3', 'melachim-4'], mb: ['melachim-1', 'melachim-2', 'melachim-3', 'melachim-4'],
  is: ['yeshayahu-1', 'yeshayahu-2', 'yeshayahu-3', 'yeshayahu-4', 'yeshayahu-5', 'yeshayahu-6'], jr: ['yirmiyahu-1', 'yirmiyahu-2', 'yirmiyahu-3', 'yirmiyahu-4'],
  ez: ['yechezkel-1', 'yechezkel-2', 'yechezkel-3'], ps: ['tehillim-1', 'tehillim-2', 'tehillim-3', 'tehillim-4', 'tehillim-5', 'tehillim-6', 'tehillim-7'],
  pr: ['mishlei-1', 'mishlei-2'], jb: ['iyov-1', 'iyov-2'], dn: ['daniel'], er: ['ezra-nechemya-1', 'ezra-nechemya-2'], ne: ['ezra-nechemya-1', 'ezra-nechemya-2'],
  ca: ['divrei-hayamim-1', 'divrei-hayamim-2', 'divrei-hayamim-3'], cb: ['divrei-hayamim-1', 'divrei-hayamim-2', 'divrei-hayamim-3'],
  ss: ['megillot-1', 'megillot-2', 'megillot-3'], ru: ['megillot-1', 'megillot-2', 'megillot-3'], lm: ['megillot-1', 'megillot-2', 'megillot-3'], ec: ['megillot-1', 'megillot-2', 'megillot-3'], es: ['megillot-1', 'megillot-2', 'megillot-3'],
  ho: ['trei-asar-1', 'trei-asar-2', 'trei-asar-3', 'trei-asar-4', 'trei-asar-5'],
};
for (const c of ['jl', 'am', 'ob', 'jn', 'mi', 'na', 'hb', 'zp', 'hg', 'zc', 'ml']) VOL[c] = VOL.ho;
const SEFER = { gn: 'sefer-bereshit', ex: 'sefer-shemot', lv: 'sefer-vayikra', nu: 'sefer-bamidbar', dt: 'sefer-devarim' };
const pdfs = { files: {}, books: {}, parashot: {} };
const mb = (n) => Math.max(0.1, Math.round((have[n] / 1e6) * 10) / 10);
for (const n of Object.keys(have)) pdfs.files[n] = mb(n);
for (const [code, vols] of Object.entries(VOL)) pdfs.books[code] = vols.filter((n) => have[n]);
for (const [code, n] of Object.entries(SEFER)) pdfs.books[code] = have[n + '-1'] ? [n + '-1', n + '-2', n + '-3'].filter((x) => have[x]) : have[n] ? [n] : []; // חומש שחולק לכרכים: הכרכים הם הגרסה העדכנית
for (const [code, list] of Object.entries(PARASHOT)) for (const [pid] of list) if (have['parashat-' + pid]) pdfs.parashot[code + '/' + pid] = 'parashat-' + pid;
const WORD = path.resolve(process.cwd(), 'public/word'); // scripts/gen-word.ts
pdfs.word = fs.existsSync(WORD) ? Object.fromEntries(fs.readdirSync(WORD).filter((f) => f.endsWith('.docx')).map((f) => [f.slice(0, -5), Math.max(0.1, +(fs.statSync(path.join(WORD, f)).size / 1e6).toFixed(1))])) : {};
fs.writeFileSync(path.join(OUT, 'pdfs.json'), JSON.stringify(pdfs));
console.log('pdfs', Object.keys(have).length);
index.totalWords = totalWords;
index.totalChapters = totalChapters;
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index));
console.log("books", BOOKS.length, "chapters", totalChapters, "words", totalWords);
