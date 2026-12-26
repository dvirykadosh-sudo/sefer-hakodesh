import Link from "next/link";

export interface MapPoint { slug: string; he: string; place: string; at: [number, number] }

export const W = 900, H = 520, LON = [-12, 42], LAT = [57, 27];
export const xy = ([lon, lat]: [number, number]): [number, number] => [((lon - LON[0]) / (LON[1] - LON[0])) * W, ((LAT[0] - lat) / (LAT[0] - LAT[1])) * H];
// קווי חוף מפושטים, רק כדי להתמצא
export const COASTS: [number, number][][] = [
  [[42, 57], [30, 60], [21, 57], [21, 55], [14, 54], [10, 55], [8, 54], [4, 52], [1.5, 50.5], [-1.5, 49.5], [-4.5, 48.4], [-1.2, 46], [-1.6, 43.4], [-9, 43.2], [-9.3, 38.7], [-8.9, 37], [-6, 36.2], [-2, 36.8], [0, 38.7], [-0.3, 39.6], [3.2, 41.9], [3.1, 43.2], [7.5, 43.8], [9.5, 44.2], [11, 42.4], [15.6, 40], [16, 38], [17.1, 39], [16.8, 40.4], [18.4, 40], [16, 41.6], [12.4, 44.2], [13.6, 45.7], [16.5, 43.4], [19.4, 41.5], [21.2, 38.4], [22.8, 36.6], [24, 38], [22.9, 40.4], [26.2, 40.8], [28.9, 41.2], [28, 43.4], [30.8, 46.4], [33.6, 45.9], [36.5, 45.4], [39, 44], [42, 42]],
  [[42, 41.4], [38, 41], [35, 42], [31, 41.2], [29, 41], [26.3, 39.4], [27.5, 37], [30.6, 36.7], [34, 36.2], [36, 36.6], [35.6, 34.4], [34.9, 32.4], [34.2, 31.3], [32.4, 31.2], [30, 31.3], [25, 31.6], [20, 32.2], [19, 30.3], [15.3, 32.3], [11.2, 33.2], [10.2, 34.4], [11, 37], [5, 36.8], [-2, 35.1], [-5.9, 35.8], [-9.6, 31], [-10, 27]],
];

/** מפה סכמטית: איפה פעלו המפרשים. נקודה אחת לכל מקום, והשמות ברשימה שמתחת */
export default function PlacesMap({ points }: { points: MapPoint[] }) {
  const by = new Map<string, MapPoint[]>();
  for (const p of points) by.set(p.place, [...(by.get(p.place) ?? []).filter((x) => x.slug !== p.slug), p]);
  const places = [...by.values()].sort((a, b) => b[0].at[1] - a[0].at[1]);
  if (places.length < 2) return null;
  return (
    <section className="mt-10" aria-labelledby="places-h" data-places-map>
      <h2 id="places-h" className="font-serif text-2xl font-bold">איפה הם חיו</h2>
      <p className="text-sm text-muted">מפה סכמטית. מקומות הלידה והפטירה מ-Sefaria, והמיקום על המפה משוער.</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full rounded-lg border border-line bg-surface" aria-hidden style={{ direction: "ltr" }}>
        {COASTS.map((c, i) => <polyline key={i} points={c.map((p) => xy(p).map((n) => n.toFixed(1)).join(",")).join(" ")} fill="none" stroke="var(--muted)" strokeOpacity=".55" strokeWidth="1.5" strokeLinejoin="round" />)}
        {places.map((g, i) => {
          const [x, y] = xy(g[0].at);
          return <g key={g[0].place}><circle cx={x} cy={y} r={9 + Math.min(g.length, 4) * 1.5} fill="var(--accent)" /><text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--bg)">{i + 1}</text></g>;
        })}
      </svg>
      <ol className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((g, i) => (
          <li key={g[0].place} className="text-sm">
            <b>{i + 1}. {g[0].place}:</b>{" "}
            {g.map((p, k) => <span key={p.slug}>{k > 0 && ", "}<Link href={`/commentators/${encodeURIComponent(p.slug)}`} className="inline-block py-1 text-accent hover:underline">{p.he}</Link></span>)}
          </li>
        ))}
      </ol>
    </section>
  );
}
