import { drawMap, isTall, type MapDef } from "@/lib/maps";

/** מפה סכמטית. f: הגדלה של אזור אחד מתוך המפה */
export default function MapView({ m, f = m.f }: { m: MapDef; f?: string }) {
  const d = drawMap(m, f), wide = !isTall(f), name = f === m.f ? m.t : `${m.t}, ארץ ישראל`;
  return (
    <figure className="map mt-6">
      <div dir="ltr" className="overflow-x-auto" tabIndex={0} role="region" aria-label={`מפה: ${name}`}>
        <svg viewBox={`0 0 ${d.w} ${d.h}`} data-wide={wide || undefined} role="group" aria-label={name} style={{ maxWidth: d.w }}>
          <rect width={d.w} height={d.h} className="map-land" />
          {d.sea.map((s, i) => <path key={i} d={s} className="map-sea" />)}
          {d.rivers.map((s, i) => <path key={i} d={s} pathLength={1} className="map-river" />)}
          {d.names.map((n) => <text key={n.t} x={n.x} y={n.y} className="map-name">{n.t}</text>)}
          {d.way && <path d={d.way} className="map-way" />}
          {d.marks.map((k) => <a key={k.n} href={`#p${k.n}`}><circle cx={k.x} cy={k.y} r={13} className="map-dot" /><text x={k.x} y={k.y + 5.5} className="map-num">{k.n}</text>{" "}<text x={k.lx} y={k.ly} textAnchor={k.a} direction="ltr" className="map-label">{k.t}</text></a>)}
        </svg>
      </div>
      <figcaption className="mt-2 text-muted">מפה סכמטית. קווי החוף והמקומות מקורבים.{wide && <span className="no-print sm:hidden"> במסך צר אפשר להזיז את המפה הצידה.</span>}</figcaption>
    </figure>
  );
}
