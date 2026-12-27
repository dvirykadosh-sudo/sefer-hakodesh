/** שאלות "מי אמר" מתוך לשון הדף עצמו. טהור: אין ניחוש, השם והמשפט נחתכים מן הגמרא */
const ONE = "אביי|רבא|רבה|רבינא|שמואל|עולא|ריש לקיש|מר זוטרא|אמימר|רבין|לוי|בר פדא";
const FIRST = "יוחנן|אלעזר|אליעזר|יהודה|יוסי|שמעון|מאיר|עקיבא|ישמעאל|יהושע|אבהו|חייא|זירא|ינאי|אבין|אבא|יצחק|ירמיה|נחמן|הונא|חסדא|ששת|פפא|יוסף|אשי|אחא|אסי|אמי|דימי|משרשיא|כהנא|גידל|המנונא|נתן|חנינא|טרפון|חנן|מרי|זביד|ביבי|אדא|אידי|ספרא|יימר|שילא|מתנה|עמרם|חנינה|אמי|תנחום";
const NAME = `(?:(?:רבי|רב) (?:${FIRST})(?: (?:בר|בן) [א-ת]+(?: בן [א-ת]+)?| ברבי [א-ת]+| ב?ריה דרב [א-ת]+)?|${ONE})(?![א-ת])`;
const BARE = /[\u0591-\u05c7]/g;
export interface DafQ { quote: string; right: string; options: string[]; amud: "a" | "b"; n: number }
export function dafQuiz(pages: { amud: "a" | "b"; l: { n: number; t: string }[] }[], count = 5): DafQ[] {
  const found: Omit<DafQ, "options">[] = [], names = new Set<string>();
  for (const p of pages) for (const s of p.l) {
    const t = s.t.replace(/<[^>]*>/g, "").replace(BARE, "").replace(/־/g, " ").replace(/\s+/g, " ").trim();
    for (const m of t.matchAll(new RegExp(NAME, "g"))) names.add(m[0]);
    const m = new RegExp(`(?:^|[ .:])(?:(?:אמר|מתקיף|מתיב)(?: ליה| להו| לך| לה)? (${NAME})|(${NAME}) (?:אמר|אומר))[:,]? (.+)`).exec(t);
    if (!m) continue;
    const who = m[1] ?? m[2], rest = m[3];
    // שרשרת מסירה ("אמר פלוני אמר פלוני") או פנייה לחכם אחר: אין תשובה אחת ברורה, מדלגים
    if (/^(אמר|משמיה|משום|בשם|לרב|לרבי|לאביי|לרבא|דאמר|בר |בן |ב?ריה )/.test(rest)) continue;
    const quote = rest.split(/[.:?!]/)[0].replace(/^[\s,–—-]+/, "").split(" ").slice(0, 14).join(" ");
    if (quote.split(" ").length < 4 || quote.includes(who)) continue;
    found.push({ quote, right: who, amud: p.amud, n: s.n });
  }
  const uniq = found.filter((x, i) => found.findIndex((y) => y.quote === x.quote) === i), step = Math.max(1, uniq.length / count), pool = [...new Set([...names, "אביי", "רבא", "רבי יוחנן", "רב פפא"])];
  return Array.from({ length: Math.min(count, uniq.length) }, (_, i) => uniq[Math.floor(i * step)]).map((x, i) => {
    const others = pool.filter((n) => n !== x.right && !n.startsWith(x.right) && !x.right.startsWith(n)), k = (x.n * 7 + i * 3) % Math.max(1, others.length), o = [0, 1, 2].map((q) => others[(k + q) % others.length]);
    o.splice((x.n + i) % 4, 0, x.right); return { ...x, options: [...new Set(o)] };
  });
}
