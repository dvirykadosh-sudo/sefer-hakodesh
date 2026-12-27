import type { Metadata } from "next";
import Link from "next/link";
import HalachaFloat from "@/components/desk/HalachaFloat";
import DayTools from "@/components/halacha/DayTools";
import BookDay from "@/components/halacha/BookDay";
import { YEAR, dayOf } from "@/lib/halacha-year";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getDailyLearning, getRawText, buildSegments } from "@/lib/sefaria";
import { studyHref } from "@/lib/refs";
import { addDays, gregDate, hebrewDate, inRange, parseIso, todayIso } from "@/lib/halacha-days";
import { readableHalachaRef } from "@/lib/ref-text";
import { halachaArt } from "@/data/atlas-art";
import { within } from "@/lib/within";
import { seifText, siman } from "@/lib/shulchan-local";
import { hebNumeral } from "@/lib/story-labels";

/** הסעיפים של היום שיש בהם הגהת רמ״א, מהנוסח השמור */
function glosses(url?: string | null) {
  const m = /^Shulchan_Arukh,_Orach_Chayim\.(\d+)\.(\d+)(?:-(?:(\d+)\.)?(\d+))?$/.exec(decodeURIComponent(url ?? "")); if (!m) return null;
  const [a, b] = [+m[1], +m[2]], c = m[3] ? +m[3] : a, d = m[4] ? +m[4] : b, out: { n: number; f: number; x: NonNullable<ReturnType<typeof seifText>> }[] = [];
  for (let n = a; n <= c && n - a < 4; n++) for (const x of siman(n)?.seifim ?? []) if ((n > a || x.n >= b) && (n < c || x.n <= d) && x.bits.some((q) => q.rema)) out.push({ n, f: x.n, x });
  return out;
}

type Props = { searchParams: Promise<{ date?: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const d = sp.date && parseIso(sp.date) && inRange(sp.date) ? parseIso(sp.date)! : null;
  return { ...base, title: d ? `הלכה יומית — ${gregDate(d)}` : base.title };
}
const base: Metadata = {
  title: "הלכה יומית — לכל יום",
  description: "ההלכה היומית של היום (שולחן ערוך, לפי מחזור ההלכה היומית), עם הטקסט המלא, מעבר בין ימים וקישור ללימוד עם המפרשים.",
};


const OTHER_LABELS: Record<string, string> = {
  "Daf Yomi": "דף יומי", "Daily Mishnah": "משנה יומית", "Daily Rambam": "רמב״ם יומי", "Daily Rambam (3 Chapters)": "רמב״ם — 3 פרקים",
  "Tanakh Yomi": "תנ״ך יומי", "Yerushalmi Yomi": "ירושלמי יומי", "Parashat Hashavua": "פרשת השבוע", "Daf a Week": "דף שבועי",
};

export default async function HalachaPage({ searchParams }: Props) {
  const sp = await searchParams;
  const today = todayIso();
  const iso = sp.date && parseIso(sp.date) && inRange(sp.date) ? sp.date : today;
  const date = parseIso(iso)!, book = dayOf(iso);
  let item = null as Awaited<ReturnType<typeof getDailyLearning>>["items"][number] | null;
  let others: Awaited<ReturnType<typeof getDailyLearning>>["items"] = [];
  let segments: { n: number; label: string; html: string }[] = [];
  let failed = false;
  try {
    const d = await within(getDailyLearning(date), 12_000);
    item = d.items.find((i) => i.titleEn === "Halakhah Yomit") ?? null;
    others = d.items.filter((i) => i.titleEn !== "Halakhah Yomit" && OTHER_LABELS[i.titleEn]);
    if (item?.url) {
      const raw = await within(getRawText(item.url), 12_000);
      segments = buildSegments(raw, item.url).segments.map((s) => ({ n: s.n, label: s.label, html: s.html }));
    }
  } catch {
    failed = true;
  }
  const rema = glosses(item?.url);
  const prev = addDays(iso, -1);
  const next = addDays(iso, 1);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ label: "הלכה יומית" }]} />
      <header className="mt-3 text-center">
        <h1 className="font-serif text-5xl font-bold sm:text-6xl">הלכה יומית</h1>
        <p className="mt-2 text-lg font-semibold" data-halacha-date>{hebrewDate(date)}</p>
        <p className="text-sm text-muted">{gregDate(date)}{iso === today ? " · היום" : ""}</p>
        <nav aria-label="מעבר בין ימים" className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Link href={`/halacha?date=${prev}`} rel="prev" className="press rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">היום הקודם</Link>
          {iso !== today && <Link href="/halacha" className="press rounded-xl border border-accent bg-accent-soft px-4 py-2 text-sm font-bold text-accent">היום</Link>}
          <Link href={`/halacha?date=${next}`} rel="next" className="press rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">היום הבא</Link>
          <form action="/halacha" className="flex items-center gap-1">
            <label className="sr-only" htmlFor="hd">בחירת תאריך</label>
            <input id="hd" name="date" type="date" defaultValue={iso} className="rounded-xl border border-line bg-surface px-2 py-1.5 text-sm" />
            <button className="press rounded-xl border border-line bg-surface px-3 py-2 text-sm font-semibold hover:border-accent">מעבר</button>
          </form>
          <Link href={`/halacha/month?date=${iso}`} className="press rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">לוח החודש</Link>
        </nav>
      </header>

      {book && <section className="mt-10" aria-labelledby="h-book" data-halacha-book><p className="text-center text-muted">מתוך <Link href={`/halacha/year/${book.m.id}#d${book.x.d}`} className="text-accent underline underline-offset-4">הלכה יומית לשנת {YEAR}</Link></p><h2 id="h-book" className="sr-only">ההלכה מן הספר השנתי</h2><BookDay x={book.x} month={book.m.he} h={3} /><p className="mt-3 text-muted">הביאור נועד ללימוד ואינו פסק הלכה. למעשה פונים לרב.</p></section>}

      {failed && <p className="mt-8 rounded-2xl border border-line bg-surface p-6 text-center" role="alert">לא הצלחנו לטעון את ההלכה היומית כרגע (Sefaria לא זמינה). נסו שוב בעוד רגע.</p>}
      {!failed && !item && <p className="mt-8 rounded-2xl border border-line bg-surface p-6 text-center">אין הלכה יומית רשומה ליום זה.</p>}
      {item && (
        <section className="mt-8" aria-label="ההלכה היומית">
          {halachaArt(item.url ?? "") && <svg viewBox="0 0 100 100" className="k-art hl-art" aria-hidden data-halacha-art dangerouslySetInnerHTML={{ __html: halachaArt(item.url ?? "")! }} />}<h2 className="font-serif text-2xl font-bold" data-halacha-ref>{readableHalachaRef(item.displayHe)}</h2>
          <div className="mt-4 rounded-3xl border border-line bg-surface p-5 font-serif text-xl leading-[2] sm:p-7" data-halacha-text>
            {segments.map((s) => (
              <p key={s.n} className="mb-4 text-justify">
                <span className="me-2 align-top text-sm font-bold text-gold">{s.label}</span>
                <span className="text-source sefaria-html" dangerouslySetInnerHTML={{ __html: s.html }} />
              </p>
            ))}
          </div>
          <HalachaFloat title={readableHalachaRef(item.displayHe)} html={segments.map((s) => s.html)} href={`/halacha?date=${iso}`} />
          <DayTools prev={prev} next={next} textSelector="[data-halacha-text]" />
          {rema && <section className="mt-10" aria-labelledby="h-rema" data-rulings={rema.length}><h2 id="h-rema" className="font-serif text-3xl font-bold">מחלוקת והכרעה</h2>
            {rema.length === 0 ? <p className="mt-2 text-lg">הרמ״א לא הוסיף כאן הגהה, ואין בסעיפים האלה מחלוקת בינו ובין מרן.</p> : rema.map((r) => <div key={`${r.n}.${r.f}`} className="border-b border-line py-5"><h3 className="text-lg text-gold">סימן {hebNumeral(r.n)}, סעיף {hebNumeral(r.f)}</h3><dl className="mt-2 grid gap-x-10 gap-y-3 md:grid-cols-2">{[["מרן", false], ["הרמ״א", true]].map(([t, k]) => <div key={String(t)}><dt className="font-bold">{t}</dt><dd className="font-serif text-lg leading-loose">{r.x.bits.filter((q) => q.rema === k).map((q) => q.t).join(" ")}</dd></div>)}</dl></div>)}
            <p className="mt-3 text-muted">בדרך כלל עדות המזרח נוהגות כמרן, והאשכנזים כרמ״א. לא כל הגהה היא מחלוקת: לפעמים היא רק מוסיפה או מסבירה. למעשה שואלים רב.</p></section>}
          {item.studyRef && (
            <p className="mt-4 text-center">
              <Link href={studyHref(item.studyRef)} className="press inline-block rounded-2xl border border-accent bg-accent-soft px-6 py-3 font-bold text-accent">ללימוד עם המפרשים והמחלוקות ›</Link>
            </p>
          )}
        </section>
      )}
      {others.length > 0 && (
        <section className="mt-10" aria-labelledby="other-daily">
          <h2 id="other-daily" className="font-serif text-2xl font-bold">עוד לימוד יומי בתאריך זה</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {others.map((o) => (
              <li key={o.titleEn}>
                <Link href={studyHref(o.studyRef!)} className="press block rounded-2xl border border-line bg-surface px-4 py-3 transition hover:border-accent">
                  <span className="text-xs text-muted">{OTHER_LABELS[o.titleEn]}</span>
                  <span className="block font-serif text-lg font-bold">{o.displayHe}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
