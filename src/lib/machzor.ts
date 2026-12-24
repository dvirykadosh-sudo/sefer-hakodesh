import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { MachzorBook, MachzorService } from "./machzor-books";
import { getLiveParts } from "./sefaria";
import { segments, type SdSeg } from "./siddur";
import { sanitizeHtml, splitLong } from "./text-utils";

let selichot: { parts: { he: string; x: string[] }[] } | null = null;

/** הנוסח של תפילה אחת מן המחזור. הסליחות שמורות מקומית, והשאר נטען מ-Sefaria. segs ריק: החלק לא נטען */
export async function loadService(b: MachzorBook, s: MachzorService): Promise<{ he: string; segs: SdSeg[] }[]> {
  let texts: string[][];
  if (b.id === "selichot") {
    selichot ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "siddur", "selichot.json"), "utf8")) as NonNullable<typeof selichot>;
    texts = selichot.parts.map((p) => p.x.map(sanitizeHtml));
  } else {
    const refs = s.parts.map(([r]) => `${b.en}, ${r}`);
    const got = await getLiveParts(refs);
    texts = refs.map((r) => got[r] ?? []);
  }
  // הסימון לפי היום שייך לסידור; במחזור כל הנוסח נאמר, ולכן בלי תנאים
  return s.parts.map(([r, he], i) => ({ he, segs: segments({ id: r, he, ref: r, x: texts[i].flatMap(splitLong) }).map((g) => ({ ...g, cond: null, html: g.html.replace(/ data-(?:cond|label)="[^"]*"/g, "") })) }));
}
