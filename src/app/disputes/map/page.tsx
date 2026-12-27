import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { getAllDisputes } from "@/lib/disputes-server";
import { commentatorStats, DISPUTE_DOMAINS, disputeDomain, pairStats } from "@/lib/dispute-extras";
import { countOf } from "@/lib/count";

export const metadata: Metadata = { openGraph: { images: [ogPage("/disputes/map")] }, title: "ארץ המחלוקות", description: "כל המחלוקות כמפת אזורים לפי נושא, ומעגל אחד שמראה מי מסכים עם מי." };
export const revalidate = 600;

const LAND: Record<string, { d: string; c: string; at: [number, number]; pins: [number, number][] }> = {
  "הלכה": { d: "M560 60C660 20 800 40 860 110s50 170-20 230-190 60-250 10-90-110-80-170-20-90 50-120z", c: "#b4823a", at: [700, 95], pins: [] },
  "פרשנות": { d: "M60 90C120 30 280 20 370 60s120 100 90 170-110 90-190 90-190-20-225-80S20 130 60 90z", c: "#3f7390", at: [255, 80], pins: [] },
  "אגדה": { d: "M90 400C150 345 270 350 340 380s90 90 50 140-140 60-220 50-130-40-135-85 25-60 55-85z", c: "#5d7f4a", at: [215, 405], pins: [] },
  "לשון": { d: "M520 430C570 385 690 385 760 415s70 80 20 120-150 45-210 25-85-85-50-130z", c: "#8a5476", at: [645, 440], pins: [] },
};
const BOX: Record<string, [number, number, number, number]> = { "הלכה": [585, 135, 820, 335], "פרשנות": [90, 120, 410, 280], "אגדה": [100, 445, 350, 530], "לשון": [560, 480, 740, 530] };

export default async function DisputeMapPage() {
  await perRequest();
  const all = await getAllDisputes(), people = commentatorStats(all), pairs = pairStats(all).map((p) => ({ ...p, agree: p.together - p.disagree })).filter((p) => p.agree > 0);
  const by = DISPUTE_DOMAINS.map((dm) => ({ dm, l: all.filter((d) => disputeDomain(d) === dm) })).filter((x) => x.l.length);
  let n = 0;
  const no = new Map<string, number>(); for (const g of by) for (const d of g.l) no.set(d.id, ++n);
  const ring = people.map((p, i) => { const a = (i / people.length) * Math.PI * 2 - Math.PI / 2; return { ...p, a, x: 360 + 225 * Math.cos(a), y: 360 + 225 * Math.sin(a) }; });
  const at = new Map(ring.map((r) => [r.slug, r]));
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-6">
      <TopHead t="ארץ המחלוקות" d="כל נושא הוא אזור, וכל נקודה היא מחלוקת. אחר כך מעגל אחד: מי מסכים עם מי." scene="two-ways" up={{ href: "/disputes", label: "מפת המחלוקות" }} />
      <section className="dm" aria-label="המחלוקות לפי נושא" data-topic-map>
        <svg viewBox="0 0 920 600" aria-hidden>
          <defs><filter id="dm-r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="26" /></filter></defs>
          <g filter="url(#dm-r)">{by.map(({ dm }) => <g key={dm}><path d={LAND[dm].d} fill="none" stroke="#7fa3ad" strokeOpacity=".5" strokeWidth="26" /><path d={LAND[dm].d} fill={LAND[dm].c} fillOpacity=".75" stroke="#5a3b1e" strokeWidth="3" /></g>)}</g>
          {by.map(({ dm, l }) => {
            const [x0, y0, x1, y1] = BOX[dm], cols = Math.max(1, Math.min(l.length, Math.round(Math.sqrt((l.length * (x1 - x0)) / Math.max(40, y1 - y0))))), rows = Math.ceil(l.length / cols);
            return <g key={dm}><text x={LAND[dm].at[0]} y={LAND[dm].at[1]} textAnchor="middle" fontSize="34" fontWeight="800" fill="#2a1a0c" stroke="#f3e7c9" strokeWidth="6" paintOrder="stroke">{dm}</text>
              {l.map((d, i) => { const c = i % cols, r = Math.floor(i / cols), x = x1 - ((c + 0.5 + (r % 2 ? 0.18 : -0.12)) * (x1 - x0)) / cols, y = y0 + ((r + 0.5) * (y1 - y0)) / rows + (c % 2 ? 9 : -5); return <Link key={d.id} href={`/disputes/${encodeURIComponent(d.id)}`} tabIndex={-1}><circle cx={x} cy={y} r="16" fill="#f8efd9" stroke="#5a3b1e" strokeWidth="2.5" /><text x={x} y={y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill="#2a1a0c">{no.get(d.id)}</text></Link>; })}</g>;
          })}
        </svg>
        <div className="dm-l">
          {by.map(({ dm, l }) => <div key={dm}><h2><i style={{ background: LAND[dm].c }} aria-hidden />{dm} <small className="text-base font-normal text-muted">{countOf(l.length, "מחלוקות")}</small></h2><ol start={no.get(l[0].id)}>{l.map((d) => <li key={d.id}><Link href={`/disputes/${encodeURIComponent(d.id)}`}>{d.topic}</Link></li>)}</ol></div>)}
        </div>
      </section>
      <section className="ag" aria-labelledby="ag-h" data-agree-circle>
        <h2 id="ag-h">מי מסכים עם מי</h2>
        <p>קשת מחברת שני מפרשים שנמצאים יחד באותה שיטה. קשת עבה: יותר מפעם אחת.</p>
        <div className="ag-w" tabIndex={0} role="region" aria-label="מעגל ההסכמות">
          <svg viewBox="-70 -40 860 800" role="group" aria-label="מעגל ההסכמות בין המפרשים">
            {pairs.map((p) => { const a = at.get(p.a), b = at.get(p.b); return a && b ? <path key={`${p.a}${p.b}`} d={`M${a.x} ${a.y}Q360 360 ${b.x} ${b.y}`} fill="none" stroke="var(--gold)" strokeWidth={p.agree * 2.2} strokeOpacity=".7" /> : null; })}
            {ring.map((r) => { const deg = (r.a * 180) / Math.PI, flip = Math.cos(r.a) < -0.01, x = 360 + 242 * Math.cos(r.a), y = 360 + 242 * Math.sin(r.a); return (
              <Link key={r.slug} href={`/commentators/${encodeURIComponent(r.slug)}`} aria-label={r.nameHe}><circle cx={r.x} cy={r.y} r="8" fill="var(--accent)" />
                <text transform={`translate(${x} ${y}) rotate(${flip ? deg + 180 : deg})`} dy="6" textAnchor={flip ? "end" : "start"} fontSize="17" fontWeight="600" fill="var(--ink)">{r.nameHe}</text></Link>); })}
          </svg>
        </div>
        <ul className="ag-l">{[...pairs].sort((a, b) => b.agree - a.agree).slice(0, 12).map((p) => <li key={`${p.a}${p.b}`}><b>{p.aHe}</b> ו<b>{p.bHe}</b>{p.agree > 1 ? `, ${countOf(p.agree, "פעמים")}` : ""}</li>)}</ul>
      </section>
    </main>
  );
}
