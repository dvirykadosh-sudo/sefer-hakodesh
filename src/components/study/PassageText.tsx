import Link from "next/link";
import type { Passage } from "@/lib/tanakh-sets";
import { hebNumeral } from "@/lib/story-labels";

export default function PassageText({ p, title, note, id }: { p: Passage; title: string; note?: string; id: string }) {
  return (
    <article id={id} className="scroll-mt-20 border-t border-line py-12" aria-labelledby={`${id}-h`} data-passage>
      <h2 id={`${id}-h`} className="font-serif text-4xl font-bold sm:text-5xl">{title}</h2>
      {note && <p className="mt-1 text-lg text-muted">{note}</p>}
      <p className="mt-5 font-serif text-[1.7rem] leading-[2] sm:text-3xl sm:leading-[2]">{p.verses.map((v) => <span key={v.n}><small className="me-1 text-base text-muted">{hebNumeral(v.n)}</small>{v.t} </span>)}</p>
      <p className="mt-3"><Link href={`/study/${p.ref}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{p.he}, עם המפרשים</Link></p>
    </article>
  );
}
