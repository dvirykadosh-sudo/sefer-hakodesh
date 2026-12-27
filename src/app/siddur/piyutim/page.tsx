import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import PrintButton from "@/components/school/PrintButton";
const description = "בקשות לשבת בחורף, ופיוטים לברית, לחתן ולבר מצווה, במילים המלאות.";
export const metadata: Metadata = { title: "בקשות ופיוטים לשמחות", description, openGraph: { title: "בקשות ופיוטים לשמחות", description, images: [ogPage("/siddur/piyutim")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
interface Piyut { id: string; g: string; t: string; by: string; use: string; src: string; st: string[][] }
export default function Page() {
  const l = JSON.parse(readFileSync(join(process.cwd(), "content", "siddur", "piyutim.json"), "utf8")) as Piyut[], groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="בקשות ופיוטים לשמחות" d={description} scene="light-book" up={{ href: "/siddur", label: "סידור" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">קהילות רבות מן המזרח קמות בשבתות החורף לפני אור הבוקר ושרות בקשות. בחסידות שרים בסעודה שלישית. הלחן עובר מפה לאוזן, ולכן כדאי לשמוע אותו אצל מי שמכיר.</p><p className="no-print mt-4"><PrintButton label="הדפסה" /></p>{groups.map((g) => <section key={g}><h2 className="pt-10 font-serif text-4xl font-bold">{g}</h2>{l.filter((x) => x.g === g).map((x) => <details key={x.id} id={x.id} className="mt-3 border-t border-line" data-piyut><summary className="flex min-h-14 cursor-pointer items-center font-serif text-3xl font-bold">{x.t}</summary><p className="text-muted">{x.by}</p><p className="mt-1 max-w-2xl text-lg leading-relaxed">{x.use}</p><div className="mt-5 space-y-6 pb-8">{x.st.map((s, i) => <p key={i} className="font-serif text-2xl leading-loose">{s.map((y, j) => <span key={j} className="block">{y}</span>)}</p>)}</div><p className="pb-4 text-muted">המקור: {x.src}.</p></details>)}</section>)}<p className="mt-10 max-w-2xl text-lg">עוד זמירות: <Link href="/siddur" className={LINK}>בסידור, שירי שבת</Link></p></main>;
}
