import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FrameMaker from "@/components/play/FrameMaker";
import { kitText } from "@/lib/kit-text";
const description = "חמש מסגרות בהשראת כתבי יד מאוירים. בוחרים פסוק או כותבים ברכה, ומדפיסים.";
export const metadata: Metadata = { title: "מסגרות פרחים", description, openGraph: { title: "מסגרות פרחים", description, images: [ogPage("/drawings")] } };
export const dynamic = "force-static";

const V = ["Psalms.92.13", "Psalms.121.8", "Song_of_Songs.2.12", "Deuteronomy.8.8", "Proverbs.3.17", "Psalms.128.3", "Isaiah.55.12", "Numbers.6.24"];
export default function Page() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><div className="no-print"><TopHead t="מסגרות פרחים" d={description} up={{ href: "/drawings", label: "אטלס הציורים" }} /></div>
    <FrameMaker verses={V.flatMap((r) => { const k = kitText(r); return k ? [{ he: k.he, t: k.v[0].t }] : []; })} /><p className="no-print mt-8 max-w-2xl text-muted">דף עם פסוק הוא דבר שבקדושה: לא זורקים אותו לפח, אלא שמים בגניזה. <Link href="/card" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לכרטיס עם ציור נוף</Link></p></main>;
}
