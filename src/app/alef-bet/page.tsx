import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { ALEF_BET } from "@/data/mishlei";
import { softName } from "@/lib/puzzles";
import { passage } from "@/lib/tanakh-sets";

const description = "עשרים ושתיים אותיות, ולכל אות פסוק מתהילים שמתחיל בה. גם להדפסה ולתלייה.";
export const metadata: Metadata = { title: "פסוק לכל אות", description, openGraph: { title: "פסוק לכל אות", description, images: [ogPage("/alef-bet")] } };
export default function AlefBetPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/kids", label: "לילדים" }, { label: "פסוק לכל אות" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">פסוק לכל אות</h1>
      <p className="no-print mt-4 max-w-2xl text-lg text-muted">{description}</p>
      <div className="no-print mt-5"><PrintButton label="הדפסה" /></div>
      <ol className="ab-g mt-8" data-alef-bet>{ALEF_BET.map(([l, c, v]) => { const p = passage("Psalms", c, v, v); return p && <li key={l}><Link href={`/study/${p.ref}`}><b aria-hidden>{l}</b><span><span className="ab-v">{softName(p.verses[0].t.replace(/[\u0591-\u05af\u05bd\u05c0]/g, "").replace(/׃$/, ""))}</span><small>{p.he}</small></span></Link></li>; })}</ol>
    </main>
  );
}
