import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import EcoPrint from "@/components/ui/EcoPrint";
import { ATLAS } from "@/data/atlas-art";
import { ART } from "@/data/kid-art";
import { getService } from "@/lib/siddur";
import { softName } from "@/lib/puzzles";
import { FRAMES } from "@/data/frames";
const description = "כרטיס בגודל דרכון: התפילה בצד אחד, ופסוקי השמירה בצד השני. מדפיסים, מקפלים ולוקחים.";
export const metadata: Metadata = { title: "תפילת הדרך לכיס", description, openGraph: { title: "תפילת הדרך לכיס", description, images: [ogPage("/siddur/travel")] } };
export const dynamic = "force-static";

export default function Page() {
  const x = getService("assorted-blessings-and-prayers")!.parts.find((p) => p.id === "traveler-s-prayer")!.x.map((s) => softName(s).replace(/<\/?(big)>/g, "")), H = ({ h, big }: { h: string; big?: boolean }) => <p className={big ? "tc-m" : ""} dangerouslySetInnerHTML={{ __html: h }} />;
  return <main className="mx-auto max-w-5xl px-4 py-8"><div className="no-print"><TopHead t="תפילת הדרך לכיס" d={description} scene="path" up={{ href: "/siddur", label: "סידור" }} /></div>
    <div className="tc" data-travel>
      <section aria-label="התפילה" style={{ borderImageSource: FRAMES[0].src }}><div className="tc-t">תפילת הדרך</div><H h={x[2]} big /></section>
      <section aria-label="פסוקי שמירה" style={{ borderImageSource: FRAMES[0].src }}><svg viewBox="0 0 100 100" className="k-art" aria-hidden dangerouslySetInnerHTML={{ __html: ART.path ?? ATLAS["יונה"] }} />{x.slice(4).map((h) => <H key={h.slice(0, 40)} h={h} />)}</section>
    </div>
    <div className="no-print mt-8"><EcoPrint label="הדפסת הכרטיס" /><h2 className="mt-8 font-serif text-3xl font-bold">מתי אומרים</h2><p className="mt-2 max-w-2xl text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: x[1] }} /><p className="mt-3 max-w-2xl text-lg leading-relaxed">אם חוזרים באותו יום מוסיפים את המילים שבסוגריים. בכרטיס שם ה׳ כתוב בה״א, ובתפילה אומרים אותו כרגיל. הנהג לא קורא בזמן הנסיעה: נוסע אחר אומר בקול, והוא עונה אמן. לשאלות על נסיעה קצרה, טיסה או נסיעה של כמה ימים שואלים רב.</p><p><Link href="/siddur/assorted-blessings-and-prayers#traveler-s-prayer" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">הנוסח המלא בסידור</Link></p></div></main>;
}
