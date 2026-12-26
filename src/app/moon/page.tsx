import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import MoonDisc from "@/components/calendar/MoonDisc";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { hebrewMonthName } from "@/lib/month-names";
import { gregDate, parseIso, todayIso } from "@/lib/halacha-days";
import { hdate, plus, utc } from "@/lib/hebrew-year";
import { moonFor } from "@/lib/molad";
import { hebNumeral } from "@/lib/story-labels";

export const dynamic = "force-dynamic";
const description = "הירח של הלילה, המולד, ראש חודש הבא, והזמנים לברכת הלבנה.";
export const metadata: Metadata = { title: "הירח והמולד", description, openGraph: { title: "הירח והמולד", description, images: [ogPage("/moon")] } };
export default function MoonPage() {
  const iso = todayIso(), x = moonFor(iso), rosh = parseIso(x.nextRosh)!, nm = hebrewMonthName(hdate(utc(x.nextRosh)));
  const rows = [["אחרי שלושה ימים מהמולד", "מנהג רבים מהאשכנזים להתחיל", x.times.three], ["אחרי שבעה ימים מהמולד", "דעת השולחן ערוך, ומנהג הספרדים", x.times.seven], ["חצי החודש מהמולד", "סוף הזמן לפי הרמ״א", x.times.rema], ["חמישה עשר יום מהמולד", "סוף הזמן לפי השולחן ערוך", x.times.sa]];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/calendar", label: "לוח השנה" }, { label: "הירח והמולד" }]} />
      <div className="mt-8 grid items-center gap-10 md:grid-cols-[minmax(0,24rem)_1fr]" data-moon={x.phase.toFixed(3)}>
        <MoonDisc phase={x.phase} />
        <div><p className="text-lg text-muted">היום, {hebNumeral(x.h.d)} ב{hebrewMonthName(x.h)}</p>
          <h1 className="font-serif text-5xl font-bold sm:text-7xl">הירח והמולד</h1>
          <p className="mt-5 text-xl">המולד של {hebrewMonthName(x.h)} היה ב{x.molad.text}.</p>
          <p className="mt-2 text-xl">ראש חודש {nm}: {x.nextTwo ? `שני ימים, ${gregDate(parseIso(plus(utc(x.nextRosh), -1).toISOString().slice(0, 10))!)} ו-${gregDate(rosh)}` : gregDate(rosh)}.</p>
          <p className="mt-2 text-xl">המולד הבא: {x.next.text}.</p>
          <p className="mt-6"><Link href="/siddur/blessing-of-the-moon" className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 text-lg font-bold text-bg">ברכת הלבנה בסידור</Link></p></div>
      </div>
      <section className="mt-16" aria-labelledby="kl"><h2 id="kl" className="font-serif text-4xl font-bold">מתי מברכים על הלבנה</h2>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">מברכים בלילה, כשהלבנה נראית היטב. יש מנהגים שונים מתי מתחילים, ובתשרי ובאב יש קהילות שממתינות. על המנהג שלכם שאלו את הרב.</p>
        <dl className="mt-5 divide-y divide-line">{rows.map(([t, w, v]) => <div key={t} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4"><dt><b className="text-xl">{t}</b><span className="block text-muted">{w}</span></dt><dd className="font-serif text-2xl">{v}</dd></div>)}</dl>
        <p className="mt-4 text-muted">המקור: <Link href="/study/Shulchan_Arukh,_Orach_Chayim.426" className="text-accent underline underline-offset-4">שולחן ערוך, אורח חיים תכ״ו</Link>. הזמנים לפי שעון ישראל. שעת המולד עצמה נאמרת לפי זמן ירושלים הממוצע, כמנהג המכריזים בבית הכנסת.</p></section>
    </main>
  );
}
