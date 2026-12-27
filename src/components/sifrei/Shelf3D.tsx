import { coverColor, smallCover } from "@/lib/covers";
import Link from "next/link";
import { SpineArt } from "@/components/ui/Binding";
import type { IndexBook } from "@/lib/sifrei";

/** ארון ספרים: כל ספר בעובי יחסי לאורכו. בריחוף או במיקוד הספר נשלף ומסתובב אל הכריכה */
export default function Shelf3D({ sections }: { sections: { id: string; he: string; books: IndexBook[] }[] }) {
  return (
    <div className="shelf" data-shelf>
      {sections.map((s) => (
        <section key={s.id} aria-labelledby={`sh-${s.id}`}>
          <h2 id={`sh-${s.id}`}>{s.he}</h2>
          <ul>
            {s.books.map((b, i) => (
              <li key={b.code} style={{ "--w": `${Math.round(38 + Math.min(1, Math.sqrt(b.words / 400000)) * 44)}px`, "--h": `${13.4 + ((i * 7) % 5) * 0.42}rem`, "--sp": coverColor(b.code), "--bc": coverColor(b.code), "--tone": `${((i * 5) % 7) * 4 - 12}%` } as React.CSSProperties}>
                <Link href={`/sifrei/${b.code}`} prefetch={false} title={`${b.he}: ${b.parashot ? `${b.parashot.length} פרשות` : `${b.count} פרקים`}`}>
                  <span className="sp-spine"><SpineArt he={b.he} real /></span>
                  {b.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <span className="sp-book"><img src={smallCover(b.cover)} srcSet={`${smallCover(b.cover)} 320w, ${b.cover} 720w`} sizes="(max-width: 1100px) 30vw, 200px" alt="" loading="lazy" className="sp-cover" /><span className="sp-edge" aria-hidden><SpineArt he={b.he} /></span></span>
                  )}
                  <span className="sp-top" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
