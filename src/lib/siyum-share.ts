/** חלוקת פרקים שווה בין משתתפים, לפי הסדר. ההפרש בין משתתפים הוא פרק אחד לכל היותר */
export function shareOut(books: [string, number][], people: number): { he: string; from: number; to: number }[][] {
  const total = books.reduce((a, b) => a + b[1], 0), out: { he: string; from: number; to: number }[][] = [];
  let b = 0, ch = 1;
  for (let i = 0; i < people; i++) {
    let left = Math.floor(((i + 1) * total) / people) - Math.floor((i * total) / people);
    const mine: { he: string; from: number; to: number }[] = [];
    while (left > 0) {
      const take = Math.min(left, books[b][1] - ch + 1);
      mine.push({ he: books[b][0], from: ch, to: ch + take - 1 });
      left -= take; ch += take;
      if (ch > books[b][1]) { b++; ch = 1; }
    }
    out.push(mine);
  }
  return out;
}
