import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MapView from "@/components/school/MapView";
import MapJourney, { type JMap } from "@/components/world/MapJourney";
import { km, PEAKS, PLACE_INFO, TODAY } from "@/data/map-info";
import { ALL_MAPS, drawMap, getMap, spot, type MapDef } from "@/lib/maps";
import { mapWords } from "@/lib/map-words";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";
import { localBook, plainText } from "@/lib/tanakh-local";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ALL_MAPS.map((m) => ({ id: m.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = getMap((await params).id);
  return m ? { title: `מפה: ${m.t}`, description: m.x, openGraph: { title: `מפה: ${m.t}`, description: m.x, images: [ogPage("/maps")] } } : {};
}
const refHe = (u: string) => { const [b, c, v] = u.split("."); return v ? `${heRefFromUrl(`${b}.${c}`)}, ${toHebrewNumeral(Number(v))}` : heRefFromUrl(u); };
const text = (u?: string) => { const [b, c, v] = (u ?? "").split("."); return v ? plainText(localBook(b.replace(/_/g, " "))?.[Number(c) - 1]?.[Number(v) - 1] ?? "").replace(/[\u0591-\u05af\u05bd]/g, "").replace(/\{[פס]\}/g, "").trim() : ""; };
function journey(m: MapDef): JMap {
  const d = drawMap(m), marks = new Map(d.marks.map((k) => [k.n, k]));
  return { id: m.id, t: m.t, way: m.way, w: d.w, h: d.h, sea: d.sea, rivers: d.rivers, names: d.names, peaks: PEAKS.flatMap((p) => { const s = spot(m.f, p, 20); return s && !d.marks.some((k) => Math.hypot(k.x - s[0], k.y - s[1]) < 45 || Math.hypot(k.lx - s[0], k.ly - s[1]) < 45) ? [s] : []; }), today: TODAY.flatMap(([t, x, y]) => { const s = spot(m.f, [x, y], 14); return s ? [{ t, x: s[0], y: s[1] }] : []; }),
    stops: m.p.map((p, i) => { const k = marks.get(i + 1), f = PLACE_INFO[p.n]; return { n: p.n, x: p.x, v: text(p.u), href: p.u && `/study/${p.u}`, ref: p.u && refHe(p.u), k: f?.[0] ?? "city", h: f?.[1] ?? null, now: f?.[2] ?? p.n, km: m.way && i ? Math.max(1, Math.round(km(m.p[i - 1].at, p.at))) : null, at: k ? [k.x, k.y] : null, lab: k ? [k.lx, k.ly, k.a] : [0, 0, "middle"] }; }) };
}
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default async function MapPage({ params }: Props) {
  const m = getMap((await params).id);
  if (!m) notFound();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8" data-map={m.id}>
      <div className="no-print"><Breadcrumbs items={[{ href: "/maps", label: "מפות התנ״ך" }, { label: m.t }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-6xl">{m.t}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{m.x}</p>
      {m.id === "tribes" && <p className="mt-2"><Link href="/tribes" className={A}>השבטים, הדגלים והסמלים שלהם</Link></p>}
      <MapJourney m={journey(m)} legs={m.way} />
      <details className="mt-8 border-y border-line py-3" data-map-words><summary className="min-h-11 cursor-pointer py-2 font-serif text-2xl font-bold">המפה במילים</summary><p className="mt-1 text-muted">{m.way ? "המרחק והכיוון מתחנה לתחנה, בקו ישר." : "המרחק והכיוון של כל מקום מירושלים, בקו ישר."}</p><ol className="mt-3 list-decimal space-y-2 ps-7 text-lg">{mapWords(m).map((x, i) => <li key={i}>{x}</li>)}</ol></details>
      <p className="mt-6 text-muted">מפה סכמטית. קווי החוף, המקומות, הגבהים והמרחקים מקורבים. במקומות רבים הזיהוי נתון במחלוקת.</p>
      {m.f === "r" && m.way && <><h2 className="mt-10 font-serif text-3xl font-bold">התחנות בארץ ישראל</h2><MapView m={m} f="z" /></>}
      <div className="no-print mt-8 flex flex-wrap items-center gap-6"><PrintButton label="הדפסה לכיתה" /><Link href="/maps" className={A}>כל המפות</Link></div>
    </main>
  );
}
