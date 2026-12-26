import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Listen from "@/components/school/Listen";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { gregDate, hebrewDate, parseIso, todayIso } from "@/lib/halacha-days";
import { hdate, plus, prayerNotes, utc, isoOf } from "@/lib/hebrew-year";
import { mitzvaOfDay } from "@/lib/mitzvot";
import { GROWN, storyHref, storyOfDay, storyRef } from "@/lib/stories";

export const dynamic = "force-dynamic";
const description = "לימוד קצר לכל זמן ביום: שאלה לבוקר, שלוש דקות אחרי התפילה ועשר דקות בין מנחה לערבית.";
export const metadata: Metadata = { title: "לימוד לכל זמן ביום", description, openGraph: { title: "לימוד לכל זמן ביום", description, images: [ogPage("/daily")] } };
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";

export default function DailyPage() {
  const iso = todayIso(), date = parseIso(iso)!, m = mitzvaOfDay(iso);
  let day = iso, s = storyOfDay(day);
  while (GROWN.has(s.id)) { day = isoOf(plus(utc(day), 1)); s = storyOfDay(day); }
  const morning = storyOfDay(isoOf(plus(utc(iso), 7)));
  const ask = GROWN.has(morning.id) ? s : morning;
  const h2 = "font-serif text-3xl font-bold sm:text-4xl", sec = "mt-12 border-t border-line pt-8";
  return (
    <main className="mx-auto max-w-3xl px-4 py-8" data-daily>
      <div className="no-print"><Breadcrumbs items={[{ label: "לימוד לכל זמן ביום" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לימוד לכל זמן ביום</h1>
      <p className="mt-4 text-lg text-muted">{hebrewDate(date)}, {gregDate(date)}</p>
      <Listen target="[data-daily]" />
      <section className={sec} aria-labelledby="y1" data-slot><p className="text-accent">בוקר, דקה אחת</p><h2 id="y1" className={h2}>שאלה לקחת לדרך</h2><p className="mt-3 text-2xl font-serif leading-relaxed">{ask.q[ask.q.length - 1]}</p><Link href={`/stories/${ask.id}`} className={A}>מתוך הסיפור: {ask.t}</Link></section>
      <section className={sec} aria-labelledby="y2" data-slot><p className="text-accent">אחרי התפילה, שלוש דקות</p><h2 id="y2" className={h2}>מצווה אחת</h2><p className="mt-3 text-2xl font-serif leading-relaxed">{m.t}</p>{m.b && <Link href={`/study/${m.b}.${m.c}.${m.v}`} className={A}>הפסוק עם המפרשים</Link>}<p className="mt-2 text-lg">בתפילה היום: {prayerNotes(hdate(utc(iso))).join(". ")}.</p></section>
      <section className={sec} aria-labelledby="y3" data-slot><p className="text-accent">בין מנחה לערבית, עשר דקות</p><h2 id="y3" className={h2}>{s.t}</h2><p className="mt-3 text-lg leading-loose">{s.tale}</p><Link href={storyHref(s)} className={A}>{storyRef(s)}</Link>
        <h3 className="mt-5 font-serif text-2xl font-bold">מה לומדים</h3><p className="mt-2 text-lg leading-loose">{s.learn}</p><h3 className="mt-5 font-serif text-2xl font-bold">להלכה</h3><p className="mt-2 text-lg leading-loose">{s.hal}</p><p className="mt-3 text-muted">הדברים מובאים ללימוד. במעשה שואלים רב.</p></section>
      <p className="no-print mt-8 flex flex-wrap items-center gap-x-8 gap-y-3"><PrintButton label="הדפסת היום" /><Link href="/daily/story" className={A}>כרטיסים במסך מלא</Link><Link href="/chok" className={A}>חק לישראל</Link><Link href="/halacha" className={A}>הלכה יומית</Link><Link href="/plans" className={A}>תוכניות לימוד</Link></p>
    </main>
  );
}
