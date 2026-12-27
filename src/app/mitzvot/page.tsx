import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import MitzvotList from "@/components/school/MitzvotList";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { todayIso } from "@/lib/halacha-days";
import { mitzvaArt } from "@/data/atlas-art";
import { kindHe, mitzvaOfDay, MITZVOT } from "@/lib/mitzvot";
import { hebNumeral } from "@/lib/story-labels";

export const dynamic = "force-dynamic";
const description = "תרי״ג המצוות לפי מניין הרמב״ם, עם קישור לפסוק, חיפוש ומצווה ליום.";
export const metadata: Metadata = { title: "תרי״ג מצוות", description, openGraph: { title: "תרי״ג מצוות", description, images: [ogPage("/mitzvot")] } };

export default function MitzvotPage() {
  const m = mitzvaOfDay(todayIso());
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PageScene name="light-book" y="55%" />
      <Breadcrumbs items={[{ label: "תרי״ג מצוות" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">תרי״ג מצוות</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">248 מצוות עשה ו־365 מצוות לא תעשה, בלשון הרמב״ם במניין שבראש משנה תורה.</p>
      <section className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="m-d"><svg viewBox="0 0 100 100" className="k-art hl-art" aria-hidden dangerouslySetInnerHTML={{ __html: mitzvaArt(m.t) }} /><h2 id="m-d" className="text-lg font-bold">המצווה של היום</h2><p className="mt-2 font-serif text-2xl leading-relaxed">{m.t}</p><p className="mt-2 text-muted">{kindHe(m)} {hebNumeral(m.n)}</p>{m.b && <Link href={`/study/${m.b}.${m.c}.${m.v}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לפסוק עם המפרשים</Link>}</section>
      <MitzvotList list={MITZVOT} />
      <p className="mt-8 text-muted">המניין מלמד מה מנו חכמים. לא כל המצוות נוהגות בזמן הזה, ולהלכה למעשה שואלים רב.</p>
    </main>
  );
}
