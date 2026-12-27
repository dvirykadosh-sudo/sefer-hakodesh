import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import PrintButton from "@/components/school/PrintButton";
import { TEFILLIN, TZITZIT, type Step } from "@/data/tefillin-art";
import { knowSource } from "@/lib/know";
const description = "שנים עשר שלבים, מצוירים ומוסברים, עם הסעיפים בשולחן ערוך.";
export const metadata: Metadata = { title: "תפילין וציצית בציורים", description, openGraph: { title: "תפילין וציצית בציורים", description, images: [ogPage("/halacha/tefillin")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const Steps = ({ l }: { l: Step[] }) => <ol className="mt-5 grid gap-x-8 gap-y-10 sm:grid-cols-2">{l.map((s, i) => <li key={s.t} className="break-inside-avoid" data-step><svg viewBox="0 0 300 200" className="k-art rounded-2xl" style={{ background: "#dfeaf0", height: "auto" }} role="img" aria-label={s.t} dangerouslySetInnerHTML={{ __html: s.art }} /><h3 className="mt-3 font-serif text-2xl font-bold"><span className="text-accent">{i + 1}.</span> {s.t}</h3><p className="mt-1 text-lg leading-relaxed">{s.x}</p></li>)}</ol>;
const SRC = ["OC.8.1", "OC.8.9", "OC.24.2", "OC.25.5", "OC.25.9", "OC.27.1", "OC.27.8", "OC.27.9", "OC.27.10", "OC.28.2"];
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="תפילין וציצית בציורים" d={description} scene="dawn-window" up={{ href: "/halacha", label: "הלכה יומית" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">הציורים מראים את הסדר הכללי. נוסח הברכה, כיוון הכריכה וצורת הקשר שונים בין העדות. בפעם הראשונה כדאי לעמוד ליד מי שיודע, ואת התפילין עצמן קונים מסופר מוסמך ובודקים.</p><p className="no-print mt-4"><PrintButton label="הדפסה" /></p><section className="mt-10"><h2 className="font-serif text-4xl font-bold">ציצית וטלית</h2><Steps l={TZITZIT} /></section><section className="mt-14"><h2 className="font-serif text-4xl font-bold">תפילין</h2><Steps l={TEFILLIN} /></section><section className="mt-14"><h2 className="font-serif text-4xl font-bold">הסעיפים עצמם</h2>{SRC.map((r) => { const s = knowSource(r); return s && <div key={r} className="border-t border-line py-4"><Link href={s.href} className={LINK}>{s.he}</Link><p className="max-w-2xl font-serif text-xl leading-loose">{s.v[0].t}</p></div>; })}</section></main>;
}
