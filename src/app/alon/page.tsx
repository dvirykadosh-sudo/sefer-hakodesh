import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import AlonTools from "@/components/alon/AlonTools";
import AlonPages, { type PageData } from "@/components/alon/Pages";
import { KID_SCENE } from "@/components/ui/PageScene";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { AGES, alonEssay, alonStory, HOLIDAYS, KID, parashot, type Age } from "@/lib/alon";
import { addDays, hebrewDate, parseIso, todayIso } from "@/lib/halacha-days";
import { getStory } from "@/lib/stories";
import { getBook } from "@/lib/sifrei";
import { questionsOf } from "@/lib/sifrei-enrich";
import { weekReading } from "@/lib/week-parasha";
import { CITIES, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";

const KITS = ["classic", "modern", "festive"] as const;
export const dynamic = "force-dynamic";
const description = "עלון שבת מאויר ומוכן להדפסה לכל פרשה ולכל חג, בחמש גרסאות: גיל 4 עד 6, 6 עד 9, 9 עד 12, 12 עד 16 ומבוגרים.";
export const metadata: Metadata = { title: "עלון שבועי מאויר", description, openGraph: { title: "עלון שבועי מאויר", description, images: [ogPage("/alon")] } };

export default async function AlonPage({ searchParams }: { searchParams: Promise<{ g?: string; p?: string; n?: string; t?: string; c?: string }> }) {
  const sp = await searchParams;
  const age: Age = AGES.find((a) => a.id === sp.g)?.id ?? "6-9";
  const list = parashot();
  const week = await weekReading();
  const cur = week.list[0]?.p.id;
  const hol = HOLIDAYS.find((h) => h.id === sp.p) ?? null;
  const p = list.find((x) => x.id === sp.p) ?? list.find((x) => x.id === cur) ?? list[0];
  const n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0));
  const now = !hol && week.list.some((x) => x.p.id === p.id);
  const fri = nextFriday(parseIso(todayIso())!);
  const unit = getBook(p.code)?.parashot.find((x) => x.id === p.id);
  const kids = age === "9-12", kit = KITS.find((k) => k === sp.t) ?? "classic", cover = sp.c === "1";
  const d: PageData = {
    holiday: !!hol, title: hol ? hol.he : `פרשת ${p.he}`, id: hol?.id ?? p.id, n, k: hol?.kid ?? KID[p.id], cover: hol ? undefined : unit?.cover,
    story: hol && n === 0 ? getStory(hol.story)! : alonStory(hol ? "" : p.code, hol?.id ?? p.id, n, kids),
    essay: hol ? (age === "adults" || age === "12-16" ? { t: hol.essay.t, m: hol.essay.m, ps: hol.essay.ps.map((x) => ({ h: false, x })), href: "/alon" } : null) : age === "adults" ? alonEssay(p.code, p.id, n, 150, 225) : age === "12-16" ? alonEssay(p.code, p.id, n, 110, 200) : null,
    haftarah: now ? week.haftarah?.he : undefined,
    date: now ? hebrewDate(parseIso(addDays(`${fri.getFullYear()}-${String(fri.getMonth() + 1).padStart(2, "0")}-${String(fri.getDate()).padStart(2, "0")}`, 1))!) : undefined,
    times: now ? ["jerusalem", "tel-aviv", "haifa", "beer-sheva"].flatMap((id) => { const c = CITIES.find((x) => x.id === id); if (!c) return []; const t = shabbatTimes(fri, c); return [{ city: c.he, in: fmtTime(t.candles, c.tz), out: fmtTime(t.havdalah, c.tz) }]; }) : undefined,
    ask: hol ? getStory(hol.story)!.q : questionsOf(unit?.items.flatMap((i) => i.blocks) ?? []).map((q) => q.x).filter((x) => x.length >= 35 && x.length < 130).slice(n * 4, n * 4 + 4),
  };
  return (
    <main className="mx-auto max-w-5xl px-4 py-8" id="alon">
      <div className="no-print">
        <Breadcrumbs items={[{ label: "עלון שבועי" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">עלון לשבת</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">שני עמודים מאוירים, מוכנים להדפסה. {AGES.find((a) => a.id === age)!.sub}.</p>
      </div>
      <AlonTools ages={AGES.map(({ id, he }) => ({ id, he }))} age={age} list={[...HOLIDAYS.map((h) => ({ id: h.id, he: h.he, book: "חגים ומועדים" })), ...list.map(({ id, he, book }) => ({ id, he, book }))]} id={hol?.id ?? p.id} n={n} kit={kit} cover={cover} />
      <AlonPages age={age} d={d} kit={kit} cover={cover ? KID_SCENE[d.id] ?? "shabbat" : undefined} />
    </main>
  );
}
