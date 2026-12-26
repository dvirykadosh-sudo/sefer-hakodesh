import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PassageText from "@/components/study/PassageText";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { TEFILOT, passage } from "@/lib/tanakh-sets";

const description = "חנה, דוד, שלמה, יונה ועוד: התפילות האישיות שבתנ״ך, כלשונן, עם הרגע שבו נאמרו.";
export const metadata: Metadata = { title: "תפילות מן התנ״ך", description, openGraph: { title: "תפילות מן התנ״ך", description, images: [ogPage("/tefilot")] } };
export default function TefilotPage() {
  const l = TEFILOT.flatMap(([who, when, b, c, a, z], i) => { const p = passage(b, c, a, z); return p ? [{ who, when, p, id: `t${i + 1}` }] : []; });
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <PageScene name="dawn-window" />
      <Breadcrumbs items={[{ label: "תפילות מן התנ״ך" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">תפילות מן התנ״ך</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{l.length} רגעים שבהם אדם אחד עמד וביקש, במילים שלו.</p>
      <nav aria-label="התפילות" className="my-8 grid gap-x-8 sm:grid-cols-2">{l.map((x) => <a key={x.id} href={`#${x.id}`} className="flex min-h-14 flex-col justify-center border-b border-line py-2 hover:text-accent"><b className="font-serif text-xl">{x.who}</b><span className="text-muted">{x.when}</span></a>)}</nav>
      {l.map((x) => <PassageText key={x.id} id={x.id} p={x.p} title={x.who} note={x.when} />)}
    </main>
  );
}
