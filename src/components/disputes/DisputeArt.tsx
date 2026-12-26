import Link from "next/link";
import { ART } from "@/data/kid-art";
import { lifeOf } from "@/data/sage-lives";
import { disputeScenes } from "@/data/dispute-scenes";
import { guideFor } from "@/data/dispute-guides";
import { positionColor, type DisputeDTO } from "@/lib/disputes";

const who = (d: DisputeDTO, i: number) => d.positions[i].holders.map((h) => h.nameHe).join(", ");
export const emblemOf = (slug: string): string => (ART as Record<string, string>)[lifeOf(slug)?.e ?? "book"] ?? ART.book;

/** ספר עם סמלו של המפרש. mini לקיר ולקלפים */
export function SageBook({ slug, name, mini = false }: { slug: string; name: string; mini?: boolean }) {
  return (
    <span className={`sgb ${mini ? "sgb-m" : ""}`} style={{ ["--c" as string]: lifeOf(slug)?.c ?? "#33425c" }} aria-hidden data-sage-book={slug}>
      <span className="sgb-e"><svg viewBox="0 0 100 100" dangerouslySetInnerHTML={{ __html: emblemOf(slug) }} /></span>
      <span className="sgb-n">{name}</span>
    </span>
  );
}

/** שולחן בית המדרש: השיטות משני הצדדים, והשאלה באמצע */
export function DisputeTable({ d }: { d: DisputeDTO }) {
  return (
    <section className="dt" aria-label="המחלוקת על השולחן" data-dispute-table data-n={d.positions.length}>
      <p className="dt-q">{d.question}</p>
      {d.positions.map((p, i) => (
        <div key={p.id} className="dt-s" style={{ ["--c" as string]: positionColor(i) }}>
          <p className="dt-l">{p.label}</p>
          <div className="dt-h">
            {p.holders.map((h) => (
              <Link key={h.slug} href={`/commentators/${encodeURIComponent(h.slug)}`}><SageBook slug={h.slug} name={h.nameHe} mini /><span>{h.nameHe}</span></Link>
            ))}
          </div>
          <p>{p.summary}</p>
        </div>
      ))}
    </section>
  );
}

/** המחלוקת כעץ: הפסוק בשורשים, השאלה בגזע, כל שיטה היא ענף, והמחזיקים בה עלים */
export function VerseTree({ d }: { d: DisputeDTO }) {
  const n = d.positions.length, W = 800;
  const tip = (i: number): [number, number] => (n === 1 ? [400, 150] : [W - 110 - (i * (W - 220)) / (n - 1), n > 2 && i > 0 && i < n - 1 ? 95 : 165]);
  return (
    <figure className="vt" data-verse-tree>
      <svg viewBox={`0 0 ${W} 470`} role="img" aria-label={`עץ המחלוקת: ${d.positions.map((p, i) => `${p.label}, ${who(d, i)}`).join("; ")}`}>
        <ellipse cx="400" cy="392" rx="330" ry="16" fill="color-mix(in oklab, #6b4a2a 30%, transparent)" />
        <g fill="none" stroke="#7a5532" strokeLinecap="round">
          <path d="M400 390C360 410 320 410 270 432M400 390c10 24 0 36-12 58M400 390c40 20 80 18 132 42M380 392c-24 24-40 34-60 52M420 392c24 24 40 34 58 52" strokeWidth="9" />
          <path d="M400 396C392 340 404 300 400 262" strokeWidth="36" />
          {d.positions.map((p, i) => { const [x, y] = tip(i); return <path key={p.id} d={`M400 290C400 230 ${(400 + x) / 2} 250 ${x} ${y}`} strokeWidth={n > 2 ? 13 : 16} />; })}
        </g>
        {d.positions.map((p, i) => {
          const [x, y] = tip(i), c = positionColor(i);
          return (
            <g key={p.id}>
              {Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * Math.PI * 2; return <ellipse key={k} cx={x + Math.cos(a) * 62} cy={y - 14 + Math.sin(a) * 40} rx="26" ry="13" transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * 62} ${y - 14 + Math.sin(a) * 40})`} fill={c} opacity=".5" />; })}
              <ellipse cx={x} cy={y - 14} rx="74" ry="46" fill="var(--surface)" stroke={c} strokeWidth="3" />
              <text x={x} y={y - 26} textAnchor="middle" fontSize="16" fill="var(--muted)">{p.label}</text>
              {p.holders.slice(0, 2).map((h, k) => <text key={h.slug} x={x} y={y - 3 + k * 20} textAnchor="middle" fontSize={h.nameHe.length > 13 ? 14 : 19} fontWeight="700" fill="var(--ink)">{h.nameHe}</text>)}
            </g>
          );
        })}
      </svg>
      <figcaption><b>השורש, {d.heRef}:</b> ״{d.anchorText ?? d.topic}״</figcaption>
    </figure>
  );
}

/** הסוגיה בארבע תמונות */
export function DisputeStory({ d }: { d: DisputeDTO }) {
  const s = disputeScenes(d.topic), g = guideFor(d.topic), a = g?.answers.length === d.positions.length ? g.answers : d.positions.map((p) => p.summary);
  const last = d.nafkaMina || d.halakha || "";
  const cells = [["השאלה", g?.ask ?? d.question, ""], [who(d, 0), a[0], positionColor(0)], ...(d.positions[1] ? [[who(d, 1), a[1], positionColor(1)]] : []), ...(last ? [["ומה יוצא מזה?", last, ""]] : [])];
  return (
    <section className="ds" aria-labelledby="ds-h" data-dispute-story>
      <h2 id="ds-h">הסוגיה ב{cells.length === 4 ? "ארבע" : "שלוש"} תמונות</h2>
      <ol>
        {cells.map(([t, x, c], i) => (
          <li key={i} style={c ? { ["--c" as string]: c } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/scenes/${s[i]}-s.webp`} alt="" width={800} height={450} loading="lazy" />
            <b>{t}</b>
            <p>{x}</p>
          </li>
        ))}
      </ol>
      {d.positions.length > 2 && <p className="ds-m">יש עוד {d.positions.length === 3 ? "שיטה אחת" : "שתי שיטות"}: {d.positions.slice(2).map((_, i) => who(d, i + 2)).join("; ")}.</p>}
    </section>
  );
}

/** ההכרעה כחותם, בתחתית הדף */
export function HalakhaSeal({ text }: { text: string }) {
  return (
    <section className="hs" aria-labelledby="hs-h" data-halakha-seal>
      <svg viewBox="0 0 120 120" aria-hidden>
        <path d={`M${Array.from({ length: 48 }, (_, i) => { const r = i % 2 ? 54 : 58, a = (i / 48) * Math.PI * 2; return `${(60 + r * Math.cos(a)).toFixed(1)} ${(60 + r * Math.sin(a)).toFixed(1)}`; }).join("L")}Z`} fill="#8c2f2a" />
        <circle cx="60" cy="60" r="45" fill="none" stroke="#f3d9a4" strokeWidth="2" /><circle cx="60" cy="60" r="40" fill="none" stroke="#f3d9a4" strokeWidth=".8" />
        <text x="60" y="58" textAnchor="middle" fontSize="21" fontWeight="800" fill="#f7e6c0">הלכה</text><text x="60" y="80" textAnchor="middle" fontSize="13" fill="#f7e6c0">למעשה</text>
      </svg>
      <div><h2 id="hs-h">מה נפסק</h2><p>{text}</p><p className="hs-n">זהו סיכום ללימוד. למעשה שואלים רב.</p></div>
    </section>
  );
}

/** קו צבע לכל שיטה, לכל אורך הדף */
export function PositionLines({ d }: { d: DisputeDTO }) {
  return (
    <div className="pl no-print" aria-hidden data-position-lines>
      {d.positions.map((p, i) => <i key={p.id} style={{ background: positionColor(i) }}><span style={{ background: positionColor(i) }}>{p.holders[0].nameHe}</span></i>)}
    </div>
  );
}
