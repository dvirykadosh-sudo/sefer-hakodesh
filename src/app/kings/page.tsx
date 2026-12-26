import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { ISRAEL, JUDAH, king, UNITED, type King } from "@/lib/kings";
import { studyHref } from "@/lib/refs";

const description = "כל מלכי יהודה וישראל בשני טורים, לפי הסדר: כמה זמן מלכו, מה הכתוב אומר עליהם, והפסוק.";
export const metadata: Metadata = { title: "מלכי יהודה וישראל", description, openGraph: { title: "מלכי יהודה וישראל", description, images: [ogPage("/kings")] } };
function Card({ k }: { k: King }) {
  return (
    <li className="king" data-king={k.good === undefined ? "" : k.good ? "good" : "bad"}>
      <details>
        <summary className="press grid min-h-12 cursor-pointer list-none grid-cols-[1fr_auto] items-baseline gap-x-3 [&::-webkit-details-marker]:hidden"><b className="font-serif text-2xl">{k.he}</b><span className="text-muted">{k.reign}</span>
          {k.years > 0 && <span className="king-bar" aria-hidden><span style={{ width: `${Math.max(1.5, (k.years / 55) * 100)}%` }} /></span>}</summary>
        <p className="text-source mt-2 text-xl">{k.verse}</p>
        <p className="mt-1 text-muted"><Link href={studyHref(k.ref)} className="text-accent underline underline-offset-4">{k.refHe}</Link>{k.good !== undefined && ` · ${k.good ? "הכתוב מעיד שעשה הישר בעיני ה׳" : "הכתוב מעיד שעשה הרע בעיני ה׳"}`}</p>
      </details>
    </li>
  );
}
export default function KingsPage() {
  const col = (he: string, sub: string, list: King[]) => <section><h2 className="font-serif text-3xl font-bold sm:text-5xl">{he}</h2><p className="mt-1 text-muted">{sub}</p><ol className="mt-5 divide-y divide-line border-t-4 border-accent">{list.map((k) => <Card key={k.ref} k={k} />)}</ol></section>;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageScene name="harp" />
      <Breadcrumbs items={[{ href: "/timeline", label: "ציר הזמן" }, { label: "מלכי יהודה וישראל" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מלכי יהודה וישראל</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">אורך הפס הוא אורך המלכות. לוחצים על שם וקוראים את הפסוק.</p>
      <p className="mt-3 flex flex-wrap gap-x-6"><span className="king-key" data-king="good">עשה הישר בעיני ה׳</span><span className="king-key" data-king="bad">עשה הרע בעיני ה׳</span></p>
      <div className="mt-10">{col("הממלכה המאוחדת", "לפני החלוקה בימי רחבעם", UNITED.map((k) => king(k, true)))}</div>
      <div className="mt-12 grid gap-12 sm:grid-cols-2">{col("יהודה", "בירתה ירושלים, עד חורבן הבית", JUDAH.map((k) => king(k)))}{col("ישראל", "עשרת השבטים, עד גלות אשור", ISRAEL.map((k) => king(k)))}</div>
      <p className="mt-12 max-w-2xl leading-relaxed text-muted">מספר השנים הוא כפי שכתוב בפסוק. יש מלכים שמלכו יחד עם אביהם, ולכן אי אפשר לחבר את השנים זו לזו. <Link href="/parallels?p=pilug" className="text-accent underline underline-offset-4">חלוקת הממלכה, במלכים ובדברי הימים</Link></p>
    </main>
  );
}
