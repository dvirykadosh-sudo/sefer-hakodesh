import type { CommentatorGroup } from "./sefaria";

type Groups = Record<number, CommentatorGroup[]>;

/** מוסיף פירושים שהגיעו באיחור לאלה שכבר מוצגים, באותו סדר כמו בטעינה אחת */
export function mergeCommentary(first: Groups, late: Groups): Groups {
  const out: Groups = { ...first };
  for (const [key, groups] of Object.entries(late)) {
    const n = Number(key);
    const list = [...(out[n] ?? [])];
    for (const g of groups) {
      const i = list.findIndex((x) => x.en === g.en);
      if (i < 0) list.push(g);
      else {
        const have = new Set(list[i].comments.map((c) => c.id));
        const comments = [...list[i].comments, ...g.comments.filter((c) => !have.has(c.id))];
        list[i] = { ...list[i], comments: comments.sort((a, b) => a.sourceRef.localeCompare(b.sourceRef, "en", { numeric: true })) };
      }
    }
    out[n] = list.sort((a, b) => a.order - b.order || a.he.localeCompare(b.he, "he"));
  }
  return out;
}
