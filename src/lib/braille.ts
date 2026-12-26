// ברייל עברי: עיצורים, ניקוד לפי בחירה, ספרות ופיסוק. לפי הטבלה בערך Hebrew Braille בוויקיפדיה (UNESCO, World Braille Usage).
const c = (dots: string) => String.fromCharCode(0x2800 + [...dots].reduce((s, d) => s + (1 << (+d - 1)), 0));
const L: Record<string, string> = { א: "1", ב: "1236", ג: "1245", ד: "145", ה: "125", ו: "2456", ז: "1356", ח: "1346", ט: "2345", י: "245", כ: "16", ך: "16", ל: "123", מ: "134", ם: "134", נ: "1345", ן: "1345", ס: "234", ע: "1246", פ: "124", ף: "124", צ: "2346", ץ: "2346", ק: "12345", ר: "1235", ש: "146", ת: "1456" };
const DAGESH: Record<string, string> = { ב: "12", כ: "13", ך: "13", פ: "1234", ף: "1234", ת: "1256" };
const V: Record<string, string> = { "\u05b4": "24", "\u05b5": "34", "\u05b6": "15", "\u05b7": "14", "\u05b8": "126", "\u05c7": "126", "\u05b9": "246", "\u05ba": "246", "\u05bb": "136", "\u05b0": "6", "\u05b1": "26", "\u05b2": "25", "\u05b3": "345" };
const P: Record<string, string> = { ",": "2", "׳": "3", "'": "3", ";": "23", ":": "25", ".": "256", "!": "235", "?": "236", "״": "356", '"': "356", "-": "36", "–": "36", "־": "36" };
const NUM = "245 1 12 14 145 15 124 1245 125 24".split(" ");
/** טקסט עברי לתאי ברייל. נקרא משמאל לימין */
export function toBraille(t: string, vowels = false): string {
  let out = "", num = false;
  for (const m of t.replace(/[\u0591-\u05af\u05bd\u05c0]/g, "").replace(/\u05c3/g, ":").matchAll(/([א-ת])([\u05b0-\u05bc\u05c1\u05c2\u05c7]*)|(\d)|(\s+)|(.)/gsu)) {
    const [, l, marks, d, sp, other] = m;
    if (d) { out += (num ? "" : c("3456")) + c(NUM[+d]); num = true; continue; }
    num = false;
    if (sp) { out += sp.includes("\n") ? "\n" : " "; continue; }
    if (other) { if (P[other]) out += c(P[other]); continue; }
    const dag = marks.includes("\u05bc"), v = [...marks].filter((x) => V[x]);
    if (l === "ו" && vowels && dag && !v.length) { out += c("346"); continue; }
    if (l === "ו" && vowels && /[\u05b9\u05ba]/.test(marks) && !dag) { out += c("135"); continue; }
    out += c(l === "ש" && marks.includes("\u05c2") ? "156" : (dag && DAGESH[l]) || L[l]);
    if (vowels) for (const x of v) out += c(V[x]);
  }
  return out;
}
// סדר התווים לקובץ BRF, לפי North American Braille ASCII: המקום בשורה הוא ערך התא
const ASCII = " A1B'K2L@CIF/MSP\"E3H9O6R^DJG>NTQ,*5<-U8V.%[$+X!&;:4\\0Z7(_?W]#Y)=";
/** קובץ BRF למדפסת ברייל: 40 תאים בשורה, 25 שורות בעמוד */
export function toBrf(b: string, width = 40): string {
  const lines: string[] = [];
  for (const para of b.split("\n")) { let line = ""; for (let w of para.split(" ").filter(Boolean)) { while (w.length > width) { if (line) { lines.push(line); line = ""; } lines.push(w.slice(0, width)); w = w.slice(width); } if (line && line.length + 1 + w.length > width) { lines.push(line); line = w; } else line = line ? `${line} ${w}` : w; } lines.push(line); }
  return lines.map((l, i) => [...l].map((x) => (x === " " ? " " : ASCII[x.charCodeAt(0) - 0x2800] ?? " ")).join("") + ((i + 1) % 25 ? "\r\n" : "\r\n\f")).join("");
}
