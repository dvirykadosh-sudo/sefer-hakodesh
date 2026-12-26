import { bareWord, cloze, rng, shuffle, softName } from "./puzzles";

/** דף עבודה מפרק תנ״ך: הכול מתוך הפסוקים עצמם, ולכן גם התשובות ודאיות */
export interface Worksheet {
  cloze: { n: number; parts: (string | null)[]; missing: string[] }[];
  bank: string[];
  order: { text: string; n: number }[];
  said: { quote: string; who: string; to: string; n: number }[];
  words: { w: string; n: number }[];
}
const NAMES = ["יהוה", "אלהים", "אדם", "קין", "נח", "אברם", "אברהם", "שרי", "שרה", "לוט", "אבימלך", "יצחק", "רבקה", "עשו", "יעקב", "ישראל", "לבן", "רחל", "לאה", "ראובן", "שמעון", "יהודה", "יוסף", "בנימין", "פרעה", "משה", "אהרן", "מרים", "יתרו", "חובב", "קרח", "בלק", "בלעם", "יהושע", "כלב", "עכן", "גדעון", "יפתח", "מנוח", "שמשון", "דלילה", "עלי", "שמואל", "שאול", "דוד", "יהונתן", "גלית", "אבנר", "יואב", "אביגיל", "נתן", "אבשלום", "שלמה", "ירבעם", "אליהו", "אחאב", "איזבל", "אלישע", "גחזי", "נעמן", "חזקיהו", "ישעיהו", "ירמיהו", "יונה", "נעמי", "רות", "בעז", "המן", "מרדכי", "אסתר", "אחשורוש", "איוב", "השטן", "דניאל"];
const clean = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;|&thinsp;/g, " ").replace(/\{[פס]\}/g, "").replace(/\([^()]*\)\s*\[([^\]]*)\]/g, "$1").replace(/[\u0591-\u05af\u05bd]/g, "").replace(/׀/g, "").replace(/\s+/g, " ").trim();

/** "ויאמר X אל Y": מי אמר למי, רק כששני השמות מפורשים בפסוק */
export function whoSaid(verse: string): { quote: string; who: string; to: string } | null {
  const w = verse.replace(/־/g, "־ ").split(" ").filter(Boolean);
  const b = w.map(bareWord);
  const at = b.findIndex((x, i) => (x === "ויאמר" || x === "ותאמר") && NAMES.includes(b[i + 1]) && b[i + 2] === "אל" && NAMES.includes(b[i + 3]));
  if (at < 0) return null;
  let from = at + 4;
  if (b[from] === "לאמר") from++;
  // תואר אחרי השם ("אל יוסף אחיו") אינו חלק מהדברים: מוותרים על פסוק כזה
  if (/^(אחיו|אביו|בנו|אשתו|עבדו|אמו|חתנו|חמיו|כלתה|הכהן|הנביא|המלך|מלך|בן|ואל|וכל|אביה|אחיה|אדניו|מוסף|חתן|נערו|נערה|אל)$/.test(b[from] ?? "")) return null;
  // הדברים נגמרים כשהשומע עונה ("ויאמר לו הנני")
  const reply = b.findIndex((x, i) => i > from && (x === "ויאמר" || x === "ותאמר"));
  const end = reply < 0 ? w.length : reply;
  const quote = w.slice(from, end).join(" ").replace(/־ /g, "־");
  return end - from >= 3 ? { quote, who: b[at + 1], to: b[at + 3] } : null;
}

export function makeWorksheet(raw: string[], seed: string): Worksheet {
  const r = rng(seed);
  const verses = raw.map((x, i) => ({ n: i + 1, x: softName(clean(x)), full: clean(x) }));
  const mid = verses.filter((v) => { const k = v.x.split(" ").length; return k >= 7 && k <= 20; });
  const picks = shuffle(mid.length >= 5 ? mid : verses, r);
  const cl = picks.slice(0, 5).sort((a, b) => a.n - b.n).map((v) => ({ n: v.n, ...cloze(v.x, 2, r) })).filter((c) => c.missing.length);
  // סידור פסוקים: פרוסים לאורך הפרק, כדי שהסדר יהיה סדר האירועים
  const step = verses.length / 5;
  const spread = verses.length >= 10 ? Array.from({ length: 5 }, (_, i) => verses[Math.floor(i * step + r() * Math.max(1, step - 1))]) : [];
  const order = shuffle(spread, r).map((v) => ({ n: v.n, text: v.x.split(" ").length > 9 ? `${v.x.split(" ").slice(0, 9).join(" ")}…` : v.x }));
  const said = shuffle(verses.flatMap((v) => { const s = whoSaid(v.full); return s ? [{ ...s, quote: softName(s.quote), who: softName(s.who), to: softName(s.to), n: v.n }] : []; }), r).slice(0, 5).sort((a, b) => a.n - b.n);
  const seen = new Set<string>();
  const words = shuffle(verses.flatMap((v) => v.x.split(/[ ־]/).map((w) => ({ w: w.replace(/[׃:,.]/g, ""), n: v.n }))).filter((q) => { const b = bareWord(q.w); if (b.length < 5 || seen.has(b)) return false; seen.add(b); return true; }), r).slice(0, 8);
  return { cloze: cl, bank: shuffle(cl.flatMap((c) => c.missing), r), order, said, words };
}
