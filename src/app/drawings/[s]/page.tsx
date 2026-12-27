import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Drawing from "@/components/play/Drawing";
import EcoPrint from "@/components/ui/EcoPrint";
import TopHead from "@/components/ui/TopHead";
import type { SceneName } from "@/components/ui/PageScene";
import FilterList from "@/components/words/FilterList";
import { HALLS, MIDDOT24, PLANTS, type Pic } from "@/data/atlas-art";
import { PAINTED } from "@/data/atlas-painted";
import { countOf } from "@/lib/count";
import { kitText } from "@/lib/kit-text";
import { ogPage } from "@/lib/og";
import { rashiCut } from "@/lib/rashi-cut";

type P = Pic & { img?: string };
const EXTRA: { id: string; t: string; d: string; scene: string; note?: string; l: P[] }[] = [
  { id: "plants", t: "צמחי המקרא", d: "שבעת המינים, ארבעת המינים ועוד צמחים שהתנ״ך מזכיר, עם פסוק לכל אחד.", scene: "species", note: "זיהוי של חלק מן הצמחים נתון במחלוקת, וכך גם השם העברי שלהם היום.", l: PLANTS },
  { id: "middot", t: "עשרים וארבע מידות", d: "סמל אחד לכל מידה, פסוק, ומשפט שאפשר לקחת ליום.", scene: "path", l: MIDDOT24 },
];
const ALL: typeof EXTRA = [...HALLS, ...PAINTED, ...EXTRA], find = (id: string) => ALL.find((h) => h.id === id);
const RASHI: Record<string, string> = {"הארון כארגז":"כמין ארגז","שלושה ארונות":"שלשה ארונות","לחם הפנים":"כמין תבה פרוצה","גביעי המנורה":"כמין כוסות","כפתורים":"כמין תפוחים","ידות הקרש":"ידות","ווי העמודים":"עקמים למעלה","רשת המכבר":"כמין לבוש","עמודי החצר":"כמין","רימוני המעיל":"כמין רמונים","פתילי זהב":"מרדדין","הכפורת כמכסה":"כמין דף"};
type Props = { params: Promise<{ s: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ALL.map((h) => ({ s: h.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const h = find((await params).s); return h ? { title: h.t, description: h.d, openGraph: { title: h.t, description: h.d, images: [ogPage("/drawings")] } } : {}; }
export default async function HallPage({ params }: Props) {
  const h = find((await params).s); if (!h) notFound();
  const i = ALL.indexOf(h), next = ALL[(i + 1) % ALL.length];
  return <main className="mx-auto max-w-6xl px-4 py-8" data-hall={h.id}>
    <TopHead t={h.t} d={h.d} scene={h.scene as SceneName} up={{ href: "/drawings", label: "אטלס הציורים" }} />
    <FilterList label="שם או מילה" unit="ציורים" className="dr-g mt-6" items={h.l.map((x) => { const v = x.v ? kitText(x.v) : null, w = h.id === "rashi" && x.v ? rashiCut(x.v, RASHI[x.n]) : ""; return { k: x.n, s: `${x.n} ${x.x} ${x.k ?? ""}`, el: <article className="dr-c">
      <Drawing a={x.a} img={x.img} n={x.n} />
      <h2>{x.n}{x.k && <small>{x.k}</small>}</h2><p>{x.x}</p>
      {w && <p className="dr-v"><b>רש״י:</b> {w}</p>}
      {v && !w && <p className="dr-v">{v.v[0].t}</p>}
      {v && <Link href={v.href} prefetch={false} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{v.he}</Link>}
    </article> }; })} />
    {h.note && <p className="mt-10 max-w-2xl leading-relaxed text-muted">{h.note}</p>}
    <div className="no-print mt-10 flex flex-wrap items-center gap-x-6 gap-y-3"><EcoPrint /><Link href={`/drawings/${next.id}`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">הבא: {next.t}</Link>{h.id === "choshen" && <Link href="/choshen" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">החושן והשבטים</Link>}{h.id === "sofer" && <Link href="/halacha/tefillin" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">תפילין וציצית בציורים</Link>}<span className="text-muted">{countOf(h.l.length, "ציורים")}</span></div>
  </main>;
}
