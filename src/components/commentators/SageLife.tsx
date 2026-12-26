import Link from "next/link";
import { lifeOf } from "@/data/sage-lives";
import { SageBook, emblemOf } from "@/components/disputes/DisputeArt";
import { COASTS, xy } from "@/components/commentators/PlacesMap";

const yr = (y: number) => (y < 0 ? `${-y} לפנה״ס` : String(y));

/** תחנות חייו, ומפת הדרך שלו אם נדד */
export function LifeStations({ slug, name }: { slug: string; name: string }) {
  const l = lifeOf(slug);
  if (!l) return null;
  const pts = l.s.map(([, at]) => xy(at)), uniq = new Set(pts.map((p) => p.join()));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  // המפה מתקרבת אל האזור שבו נדד
  const w = Math.max(260, Math.max(...xs) - Math.min(...xs) + 150), h = Math.max(170, Math.max(...ys) - Math.min(...ys) + 110), W = Math.max(w, h * 1.6), H = W / 1.6;
  const x0 = (Math.max(...xs) + Math.min(...xs)) / 2 - W / 2, y0 = (Math.max(...ys) + Math.min(...ys)) / 2 - H / 2, k = W / 520;
  // תחנות קרובות מאוד חולקות סימן אחד
  const marks: { x: number; y: number; n: number[]; t: string[] }[] = [];
  pts.forEach(([x, y], i) => { const m = marks.find((o) => Math.hypot(o.x - x, o.y - y) < 26 * k), t = l.s[i][0]; if (m) { m.n.push(i + 1); if (!m.t.includes(t)) m.t.push(t); } else marks.push({ x, y, n: [i + 1], t: [t] }); });
  return (
    <section className="lf" aria-labelledby="lf-h" data-life>
      <h2 id="lf-h">{uniq.size > 1 ? "הדרך שלו" : "איפה פעל"}</h2>
      <div className="lf-g">
        <ol>
          {l.s.map(([p, , t], i) => <li key={i}><i aria-hidden>{i + 1}</i><b>{p}</b><p>{t}</p></li>)}
        </ol>
        {uniq.size > 1 && (
          <figure data-life-map>
            <svg viewBox={`${x0} ${y0} ${W} ${H}`} role="img" aria-label={`מפת הנדודים של ${name}: ${l.s.map((s) => s[0]).join(", ")}`}>
              {COASTS.map((c, i) => <polyline key={i} points={c.map((p) => xy(p).join(",")).join(" ")} fill="none" stroke="#7a5a34" strokeOpacity=".6" strokeWidth={2 * k} strokeLinejoin="round" />)}
              <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#8c2f2a" strokeWidth={3 * k} strokeDasharray={`${8 * k} ${6 * k}`} strokeLinecap="round" className="lf-w" />
              {marks.map(({ x, y, n, t }, i) => {
                const left = x > x0 + W * 0.6;
                return <g key={i}><circle cx={x} cy={y} r={(n.length > 1 ? 16 : 13) * k} fill="#8c2f2a" /><text x={x} y={y + 5 * k} textAnchor="middle" fontSize={(n.length > 1 ? 12 : 15) * k} fontWeight="700" fill="#fff">{n.join(",")}</text>{t.map((q, j) => <text key={q} x={x + (left ? -21 : 21) * k} y={y + (6 + (j - (t.length - 1) / 2) * 19) * k} textAnchor={left ? "end" : "start"} fontSize={17 * k} fontWeight="700" fill="#3a2614" stroke="#f1e4c6" strokeWidth={4 * k} paintOrder="stroke">{q}</text>)}</g>;
              })}
            </svg>
            <figcaption>מפה סכמטית. המקומות מקורבים.</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

/** רבותיו מעליו, חבריו לצידו, ותלמידיו מתחתיו */
export function StudyFamily({ slug, name }: { slug: string; name: string }) {
  const l = lifeOf(slug);
  if (!l || l.t.length + l.f.length + l.p.length < 2) return null;
  const row = (t: string, a: string[], c: string) => a.length > 0 && <div className={`sf-r ${c}`}><h3>{t}</h3><ul>{a.map((x) => <li key={x}>{x}</li>)}</ul></div>;
  return (
    <section className="sf" aria-labelledby="sf-h" data-study-family>
      <h2 id="sf-h">משפחת הלימוד</h2>
      <div className="sf-o">
        {row(l.t.length > 1 ? "רבותיו" : "רבו", l.t, "sf-t")}
        <div className="sf-c"><SageBook slug={slug} name={name} mini /></div>
        {row(l.f.length > 1 ? "חבריו ובני דורו" : "בן דורו", l.f, "sf-f")}
        {row(l.p.length > 1 ? "תלמידיו" : "תלמידו", l.p, "sf-p")}
      </div>
    </section>
  );
}

export interface Span { slug: string; he: string; from: number; to: number }
/** קו החיים שלו בין בני דורו */
export function LifeLines({ me, all }: { me: Span; all: Span[] }) {
  const near = all.filter((x) => x.slug === me.slug || (x.from < me.to + 25 && x.to > me.from - 25 && x.to - x.from < 130)).sort((a, b) => a.from - b.from).slice(0, 12);
  if (near.length < 2) return null;
  const lo = Math.min(...near.map((x) => x.from)) - 5, hi = Math.max(...near.map((x) => x.to)) + 5, pc = (y: number) => ((y - lo) / (hi - lo)) * 100;
  return (
    <section className="ll" aria-labelledby="ll-h" data-life-lines>
      <h2 id="ll-h">בני דורו</h2>
      <ol>
        {near.map((x) => (
          <li key={x.slug} data-me={x.slug === me.slug || undefined}>
            {x.slug === me.slug ? <b>{x.he}</b> : <Link href={`/commentators/${encodeURIComponent(x.slug)}`}>{x.he}</Link>}
            <span className="ll-b"><i style={{ insetInlineStart: `${pc(x.from)}%`, width: `${Math.max(2, pc(x.to) - pc(x.from))}%` }} /></span>
            <small>{yr(x.from)} עד {yr(x.to)}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** החיבורים עומדים על מדף אחד */
export function WorksShelf({ slug, works }: { slug: string; works: { en: string; he: string }[] }) {
  const c = lifeOf(slug)?.c ?? "#33425c";
  return (
    <div className="wsh" data-works-shelf>
      <ul>
        {works.slice(0, 24).map((w, i) => (
          <li key={w.en || w.he} style={{ ["--c" as string]: `color-mix(in oklab, ${c} ${[100, 78, 88, 68][i % 4]}%, #1a1206)`, ["--h" as string]: `${[178, 160, 190, 168, 182][i % 5]}px` }}>
            <a href={`https://www.sefaria.org/${encodeURIComponent(w.en.replace(/ /g, "_"))}?lang=he`} target="_blank" rel="noopener noreferrer" title={w.he}><span>{w.he}</span></a>
          </li>
        ))}
      </ul>
    </div>
  );
}
export { emblemOf };
