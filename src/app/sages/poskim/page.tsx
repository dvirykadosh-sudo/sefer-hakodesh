import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { sets } from "@/lib/know-sets";
const description = "תשעה עשר פוסקים: הספר, שלושה קווים בדרך הפסיקה, ומי הולך אחריו.";
export const metadata: Metadata = { title: "איך כל פוסק מכריע", description, openGraph: { title: "איך כל פוסק מכריע", description, images: [ogPage("/sages/poskim")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="איך כל פוסק מכריע" d={description} scene="library" up={{ href: "/sages", label: "חכמי ישראל" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">אלה קווים כלליים, ולכל אחד מהם יש יוצאים מן הכלל. מי שרוצה לדעת איך נוהגים שואל את הרב שלו.</p><ol className="mt-8">{sets("poskim").map(({ f: [n, y, b, slug, how, who] }) => <li key={n} className="border-t border-line py-7" data-posek><h2 className="font-serif text-3xl font-bold">{n}</h2><p className="text-muted"><bdi>{y.replace(/~/g, "").replace("-", "–")}</bdi>{y.includes("~") && ", בערך"}. {b}</p><ul className="mt-3 max-w-2xl list-disc space-y-1 ps-5 text-lg leading-relaxed">{how.split(";").map((h) => <li key={h}>{h}.</li>)}</ul><p className="mt-3 max-w-2xl">{who}.</p>{slug && <Link href={`/commentators/${encodeURIComponent(slug)}`} className={LINK}>עוד עליו באתר</Link>}</li>)}</ol></main>;
}
