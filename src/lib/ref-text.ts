/** "אורח חיים ש״ג:כ״ז-ש״ד:ב׳" → "אורח חיים, סימן ש״ג סעיף כ״ז עד סימן ש״ד סעיף ב׳". מה שאינו בתבנית הזאת חוזר כמו שהוא */
export function readableHalachaRef(s: string): string {
  const N = "[א-ת]{1,4}(?:[׳״'\"][א-ת]?)?";
  const m = new RegExp(`^(.+?),?\\s+(${N}):(${N})(?:\\s*[-–]\\s*(?:(${N}):)?(${N}))?$`).exec(s.trim());
  if (!m) return s;
  const [, book, siman, seif, siman2, seif2] = m;
  if (/^משנה /.test(book)) return !seif2 ? `${book}, פרק ${siman} משנה ${seif}` : !siman2 || siman2 === siman ? `${book}, פרק ${siman} משניות ${seif} עד ${seif2}` : `${book}, פרק ${siman} משנה ${seif} עד פרק ${siman2} משנה ${seif2}`;
  if (!/^שולחן ערוך|^אורח חיים|^יורה דעה|^אבן העזר|^חושן משפט/.test(book)) return s;
  if (!seif2) return `${book}, סימן ${siman} סעיף ${seif}`;
  if (!siman2 || siman2 === siman) return `${book}, סימן ${siman} סעיפים ${seif} עד ${seif2}`;
  return `${book}, סימן ${siman} סעיף ${seif} עד סימן ${siman2} סעיף ${seif2}`;
}
