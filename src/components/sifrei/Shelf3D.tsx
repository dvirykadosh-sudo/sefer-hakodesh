import { coverColor, smallCover } from "@/lib/covers";
import Link from "next/link";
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
              <li key={b.code} style={{ "--w": `${Math.round(38 + Math.min(1, Math.sqrt(b.words / 400000)) * 44)}px`, "--h": `${13.4 + ((i * 7) % 5) * 0.42}rem`, "--sp": coverColor(b.code), "--tone": `${((i * 5) % 7) * 4 - 12}%` } as React.CSSProperties}>
                <Link href={`/sifrei/${b.code}`} prefetch={false} title={`${b.he}: ${b.parashot ? `${b.parashot.length} פרשות` : `${b.count} פרקים`}`}>
                  <span className="sp-spine"><span>{b.he}</span></span>
                  {b.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={smallCover(b.cover)} alt="" loading="lazy" className="sp-cover" />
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
