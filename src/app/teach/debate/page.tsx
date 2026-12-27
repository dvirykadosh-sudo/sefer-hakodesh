import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { DEBATES } from "@/data/debates";
const description = "עשרה דיונים לכיתה, עם מקור לכל טענה בשני הצדדים ושאלת סיום.";
export const metadata: Metadata = { title: "בעד ונגד", description, openGraph: { title: "בעד ונגד", description, images: [ogPage("/teach/debate")] } };
export default function Page() {
  const side = (t: string, l: [string, string, string][]) => <div><h3 className="border-b-2 border-gold pb-1 text-xl font-bold">{t}</h3><ul>{l.map(([x, h, r]) => <li key={x} className="border-b border-line py-3 text-xl">{x} <Link href={`/study/${h}`} className="block text-base text-accent underline underline-offset-4">{r}</Link></li>)}</ul></div>;
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="בעד ונגד" d={description} up={{ href: "/teach", label: "למורים" }} /><ol className="mt-6 list-decimal space-y-1 ps-6 text-lg"><li>מחלקים את הכיתה לשתיים בהגרלה, ולא לפי דעה.</li><li>עשר דקות: כל צד לומד את המקורות שלו.</li><li>שלוש דקות לכל צד, ודקה לתשובה.</li><li>מחליפים צדדים, ומנסים לומר את הטענה הכי טובה של הצד השני.</li></ol><div className="mt-4"><PrintButton label="הדפסה" /></div>{DEBATES.map((d) => <article key={d.id} id={d.id} className="mt-10 break-inside-avoid border-t border-line pt-8"><h2 className="font-serif text-4xl font-bold">{d.t}</h2><p className="mt-2 text-xl text-muted">{d.x}</p><div className="mt-5 grid gap-10 md:grid-cols-2">{side("צד א׳", d.a)}{side("צד ב׳", d.b)}</div><p className="mt-5 text-xl"><b>לסיום: </b>{d.end}</p></article>)}<p className="mt-8 text-lg text-muted">הטענות מסוכמות במילים שלנו. כדאי לקרוא את המקור לפני הדיון. הדיון הוא ללימוד, ואינו פסק הלכה.</p></main>;
}
