import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import fs from "node:fs";
import path from "node:path";
import FilterList from "@/components/words/FilterList";
import { softName } from "@/lib/puzzles";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";

const description = "מילים שהמפרשים כותבים עליהן שאין להן חברה בכל המקרא: מה פירושן ואיך הבינו אותן.";
export const metadata: Metadata = { title: "מילים יחידאיות", description, openGraph: { title: "מילים יחידאיות", description, images: [ogPage("/hapax")] } };
export const dynamic = "force-static";
interface Hap { r: string; w: string; g: string; by: string; t: string }
export default function HapaxPage() {
  const l = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "learn", "hapax.json"), "utf8")) as Hap[];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מילים יחידאיות" d={description} scene="desk" />
      <FilterList label="חיפוש מילה או פירוש" unit="מילים" className="mt-4 border-t border-line" items={l.map((x) => { const [b, c, v] = x.r.split("."), text = plainText(localBook(b.replace(/_/g, " "))?.[Number(c) - 1]?.[Number(v) - 1] ?? "").replace(/[\u0591-\u05af\u05bd]/g, ""), at = text.indexOf(x.w); return { k: x.r + x.w, s: `${x.w.replace(/[\u0591-\u05c7]/g, "")} ${x.g}`, el: (
        <article className="border-b border-line py-7" data-hapax><h2 className="font-serif text-4xl font-bold">{x.w}</h2><p className="mt-1 text-xl">{x.g}</p>
          <p className="mt-4 font-serif text-2xl leading-loose">{at < 0 ? softName(text) : <>{softName(text.slice(0, at))}<mark className="rounded bg-accent/25 text-inherit">{x.w}</mark>{softName(text.slice(at + x.w.length))}</>}</p>
          <p><Link href={`/study/${x.r}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{verseRef(x.r)}</Link></p>
          <p className="mt-1 max-w-2xl text-lg leading-relaxed text-muted"><b className="font-semibold text-ink">{x.by}:</b> {x.t}</p></article>) }; })} />
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">נבחרו רק מילים שמפרש כתב עליהן בפירוש שאין להן חבר, אח או רע במקרא. ״אין לו חבר״ פירושו שאין עוד מילה כזאת להשוות אליה, ולכן מפרשים לפי העניין. לפעמים מפרש אחר מצא לה קרובה. שורת הפירוש הקצרה נכתבה כאן.</p>
    </main>
  );
}
