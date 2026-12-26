import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Solid, { type Box, type Part, type View } from "@/components/world/Solid";
import { LAND, landMesh, MIKDASH, MISHKAN, SIZES } from "@/data/solids";

const M: Record<string, { t: string; x: string; note: string; d: { boxes: Box[]; parts: Part[]; views: View[] }; more: [string, string][] }> = {
  mishkan: { t: "המשכן בתלת־ממד", x: "מסתובבים סביב החצר, נכנסים לקודש ורואים כל כלי במקומו.", note: "המידות באמות לפי ספר שמות. צורת הכלים סכמטית. גרירה מסובבת, וגם חיצי המקלדת.", d: MISHKAN, more: [["/gates/mishkan", "שער המשכן"], ["/models/mikdash", "בית המקדש"], ["/kids/world?t=mishkan", "בונים משכן, לילדים"]] },
  mikdash: { t: "בית המקדש השני בתלת־ממד", x: "עזרת נשים, שער ניקנור, המזבח וההיכל, לפי משנה מידות.", note: "המידות באמות לפי משנה מידות. גובה חומות העזרה והעיטורים סכמטיים, ויש פרטים שהמפרשים חולקים בהם.", d: MIKDASH, more: [["/study/Mishnah_Middot.1", "משנה מידות"], ["/models/mishkan", "המשכן"], ["/jerusalem", "מפת ירושלים בשכבות"]] },
  sizes: { t: "כמה גדולה הייתה התיבה?", x: "תיבת נח, המשכן וההיכל ליד דברים שמכירים היום, באותו קנה מידה.", note: "לפי אמה של 48 ס״מ. יש שיטות אחרות במידת האמה.", d: SIZES, more: [["/study/Genesis.6.15", "מידות התיבה בפסוק"], ["/tools", "ממיר מידות"], ["/models/mikdash", "בית המקדש"]] },
  land: { t: "ארץ ישראל בתבליט", x: "הרים, עמקים, ימים ובקעת הירדן. בוחרים מבט ורואים למה ״עולים״ לירושלים.", note: "תבליט סכמטי. הגובה מוגדל כדי שיראו אותו, והמספרים מקורבים.", d: { boxes: [], ...LAND }, more: [["/maps", "מפות התנ״ך"], ["/places", "מקומות בתנ״ך"]] },
};
type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(M).map((id) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const m = M[(await params).id]; return m ? { title: m.t, description: m.x, openGraph: { title: m.t, description: m.x, images: [ogPage("/models")] } } : {}; }
export default async function ModelPage({ params }: Props) {
  const id = (await params).id, m = M[id];
  if (!m) notFound();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8" data-model={id}>
      <Breadcrumbs items={[{ href: "/maps", label: "מפות התנ״ך" }, { label: m.t }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{m.t}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{m.x}</p>
      <Solid name={m.t} boxes={m.d.boxes} parts={m.d.parts} views={m.d.views} mesh={id === "land" ? landMesh() : undefined} note={m.note} />
      <h2 className="mt-12 font-serif text-3xl font-bold">כל החלקים</h2>
      <dl className="mt-3 grid gap-x-10 sm:grid-cols-2">{m.d.parts.map((p) => <div key={p.t} className="border-b border-line py-3"><dt className="font-serif text-xl font-bold">{p.t}</dt><dd className="text-lg leading-relaxed">{p.x} {p.href && <Link href={p.href} prefetch={false} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{p.src}</Link>}</dd></div>)}</dl>
      <p className="mt-8 flex flex-wrap gap-x-8">{m.more.map(([h, t]) => <Link key={h} href={h} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{t}</Link>)}</p>
    </main>
  );
}
