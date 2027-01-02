import Link from "next/link";
import Terms from "@/components/kit/Terms";
import { Byline, Notes, VideoNote } from "./SourceExtras";
import { Fragment } from "react";
import type { Block } from "@/lib/sifrei";
import { pieces } from "@/lib/sifrei-enrich";

/** טקסט המאמר: כל ציטוט שזוהה עם פסוק מקבל מראה מקום קטן, ומראי מקום בסוגריים הופכים לקישורים */
function Inline({ text, verses, en, ch, used }: { text: string; verses: Record<string, string>; en: string; ch: number; used: Set<string> }) {
  return (
    <>
      {pieces(text, verses, en, ch).map((p, i) =>
        p.k === "q" ? (
          <span key={i}>
            <q className="sifrei-q">{p.x}</q>
            {p.href && <Link href={p.href} prefetch={false} className="sifrei-v" title={`לפסוק במקומו: ${p.label}`}>{p.label}</Link>}
          </span>
        ) : p.k === "ref" ? (
          <Link key={i} href={p.href!} prefetch={false} className="sifrei-ref">{p.x}</Link>
        ) : (
          <span key={i}><Terms used={used}>{p.x}</Terms></span>
        ),
      )}
    </>
  );
}

export default function RichText({ blocks, verses, en, ch, start = 0, pics = {}, pulls = {}, sums = {} }: { sums?: Record<number, [string, string][]>; pics?: Record<number, string>; pulls?: Record<number, string>; blocks: Block[]; verses: Record<string, string>; en: string; ch: number; start?: number }) {
  // כל מונח קשה מוסבר בנגיעה, פעם אחת בכל פרק
  const used = new Set<string>();
  return (
    <div className="sifrei-prose">
      {blocks.map((b, k) => {
        const id = `b${start + k}`;
        const inner = <><Inline text={b.x} verses={verses} en={en} ch={ch} used={used} /><Notes id={id} notes={b.notes} /></>;
        const extra = <><Byline by={b.by} /><VideoNote video={b.video} /></>;
        if (b.t === "h2") return <Fragment key={id}>{pics[start + k] && <div className="art-pic" aria-hidden><img src={`/scenes/${pics[start + k]}-s.webp`} alt="" width={800} height={450} loading="lazy" /></div>}<h3 id={id} data-b={start + k} data-essay={b.essay ? "" : undefined} className={b.essay ? "sifrei-essay" : "sifrei-h2"}>{b.x}</h3>{sums[start + k] && <dl className="es-sum sifrei-noprint" aria-label="המאמר בשלוש שורות">{sums[start + k].map(([h, x]) => <div key={h}><dt>{h}</dt><dd>{x}</dd></div>)}</dl>}</Fragment>;
        if (b.t === "h3") return <h4 key={id} id={id} data-b={start + k} className="sifrei-h3">{b.x}</h4>;
        if (b.t === "msg") return <div role="note" key={id} id={id} data-b={start + k} aria-label="המסר" className="sifrei-msg"><b>המסר</b><span>{inner}</span></div>;
        return <Fragment key={id}><p id={id} data-b={start + k} className={/^[«״"]/.test(b.x) ? "hang-q" : undefined}>{inner}</p>{extra}{pulls[start + k] && <div className="art-pull" aria-hidden>{pulls[start + k]}</div>}</Fragment>;
      })}
    </div>
  );
}
