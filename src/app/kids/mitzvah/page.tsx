import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { HOLIDAYS, KID, parashot } from "@/lib/alon";
const description = "משימה אחת לבית לכל שבוע, מתוך הפרשה. אפשר להדפיס ולתלות על המקרר.";
export const metadata: Metadata = { title: "מצווה לשבוע", description, openGraph: { title: "מצווה לשבוע", description, images: [ogPage("/kids/mitzvah")] } };
export default function Page() {
  const P = parashot(), row = (id: string, he: string, m: string) => <li key={id} className="break-inside-avoid border-b border-line py-3"><Link href={`/kids/${id}`} className="text-gold hover:underline">{he}</Link><p className="font-serif text-xl">{m}</p><CheckOne id={`mitzvah-${id}`} label="עשינו" /></li>;
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="מצווה לשבוע" d={description} up={{ href: "/kids", label: "לילדים" }} /><div className="mt-5"><PrintButton label="הדפסת הלוח" /></div>
    {[...new Set(P.map((p) => p.book))].map((b) => <section key={b} className="mt-10"><h2 className="font-serif text-3xl font-bold">{b}</h2><ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">{P.filter((p) => p.book === b).map((p) => row(p.id, p.he, KID[p.id].m))}</ul></section>)}
    <section className="mt-10"><h2 className="font-serif text-3xl font-bold">בחגים</h2><ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">{HOLIDAYS.map((h) => row(h.id, h.he, h.kid.m))}</ul></section></main>;
}
