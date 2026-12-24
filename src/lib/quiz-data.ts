import "server-only";
import type { PoolVerse } from "@/components/school/Chidon";
import { KID, parashot } from "./alon";
import { STORIES } from "./stories";
import { bookHe, hebNumeral } from "./story-labels";

/** מאגר החידון: פסוק מכל פרשה, פסוק מכל סיפור, ושאלות הפרשה */
export function quizData() {
  const list = parashot().map((p) => { const [b, c, v, x] = KID[p.id].v; return { he: p.he, ref: `${bookHe(b)} ${hebNumeral(c)}, ${hebNumeral(v)}`, x, book: bookHe(b) }; });
  const pool: PoolVerse[] = [
    ...list.map((v) => ({ x: v.x, book: v.book, ref: v.ref, par: v.he })),
    ...STORIES.flatMap((s) => { const v = [...s.vs].sort((a, b) => b[2].length - a[2].length).find((q) => q[2].length < 190) ?? s.vs[0]; return [{ x: v[2], book: bookHe(s.book), ref: `${bookHe(s.book)} ${hebNumeral(v[0])}, ${hebNumeral(v[1])}` }]; }),
  ];
  const facts = parashot().flatMap((p) => KID[p.id].q.map(([q, a]): [string, string, string] => [q, a, p.he]));
  return { list, pool, facts };
}
