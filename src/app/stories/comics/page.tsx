import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import ComicPanel from "@/components/school/Comic";
import { COMICS } from "@/data/comics";
const description = "עשרה סיפורים, שש תמונות בכל אחד. בלי ציור של אדם.";
export const metadata: Metadata = { title: "סיפורי התנ״ך בתמונות", description, openGraph: { title: "סיפורי התנ״ך בתמונות", description, images: [ogPage("/stories/comics")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="סיפורי התנ״ך בתמונות" d={description} scene="olive" up={{ href: "/stories", label: "סיפורים" }} /><ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{COMICS.map((c) => <li key={c.id}><Link href={`/stories/comics/${c.id}`} className="press block hover:text-accent"><ComicPanel p={c.p[2]} id={`l-${c.id}`} /><b className="mt-3 block font-serif text-2xl">{c.t}</b><span className="text-muted">{c.he}</span></Link></li>)}</ul></main>;
}
