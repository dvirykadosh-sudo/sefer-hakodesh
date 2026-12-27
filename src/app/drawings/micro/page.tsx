import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { MICRO } from "@/data/micro";
import { kitText } from "@/lib/kit-text";
const description = "ציורים שכל קו בהם הוא אותיות של פרק אחד. מגדילים ורואים את המילים.";
export const metadata: Metadata = { title: "מיקרוגרפיה", description, openGraph: { title: "מיקרוגרפיה", description, images: [ogPage("/drawings")] } };
export const dynamic = "force-static";

export default function Page() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="מיקרוגרפיה" d={description} up={{ href: "/drawings", label: "אטלס הציורים" }} />
    <p className="mt-4 max-w-2xl text-lg leading-relaxed">סופרים יהודים בארץ ישראל ובמצרים עשו כך כבר לפני כאלף שנה: בשולי התנ״ך כתבו את הערות המסורה באותיות זעירות, בצורת פרחים, בעלי חיים ומנורות.</p>
    <ul className="mt-8 grid gap-10 md:grid-cols-2" data-micro>{MICRO.map((m) => { const [b, c, a = "1"] = m.ref.split("."), k = kitText(`${b}.${c}.${a}`)!; return <li key={m.id}><a href={`/micro/${m.id}.webp`} className="block overflow-hidden rounded-xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/micro/${m.id}-s.webp`} srcSet={`/micro/${m.id}-s.webp 700w, /micro/${m.id}.webp 1800w`} sizes="(min-width: 768px) 560px, 100vw" alt={`${m.t}, כתוב כולו באותיות של ${k.he.split(",")[0]}`} width={1800} height={1800} loading="lazy" className="h-auto w-full" /></a>
      <h2 className="mt-4 font-serif text-3xl font-bold">{m.t}</h2><p className="mt-1 text-lg">{m.x}</p><p className="flex flex-wrap gap-x-6"><Link href={`/study/${b}.${c}`} prefetch={false} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{k.he.split(",")[0]}</Link><a href={`/micro/${m.id}.webp`} download={`micro-${m.id}.webp`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">הורדה בגודל מלא</a></p></li>; })}</ul>
    <p className="mt-10 max-w-2xl leading-relaxed text-muted">האותיות כתובות לפי הסדר, שורה אחר שורה מימין לשמאל. כשהפרק נגמר לפני הציור הוא מתחיל שוב. שם ה׳ נכתב כאן בה״א.</p></main>;
}
