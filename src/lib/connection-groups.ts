// קיבוץ קשרים לפי ספר. פונקציות טהורות.

interface Item {
  ref: string;
  heRef: string;
}

/** שם הספר במראה מקום באנגלית: "Shulchan Arukh, Orach Chayim 1:2" ← "Shulchan Arukh, Orach Chayim" */
const bookKey = (ref: string) => ref.replace(/\s+\d+[ab]?(?::.*|-.*)?$/, "");

/** לפי סדר ההופעה הראשונה של כל ספר */
export function groupByBook<T extends Item>(items: T[]): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const it of items) m.set(bookKey(it.ref), [...(m.get(bookKey(it.ref)) ?? []), it]);
  return [...m];
}

/** שם הספר בעברית: החלק המשותף לתחילת כל מראי המקום */
export function bookHe(items: Item[]): string {
  const words = items.map((i) => (i.heRef || i.ref).split(" "));
  let n = 0;
  while (n < words[0].length - 1 && words.every((w) => w[n] === words[0][n])) n++;
  return words[0].slice(0, Math.max(1, n)).join(" ").replace(/,$/, "");
}
