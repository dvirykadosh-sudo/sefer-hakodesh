import type { Metadata } from "next";
import Link from "next/link";
import { PARASHA_SCENE } from "@/components/ui/PageScene";
import PrintButton from "@/components/ui/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { PARASHOT } from "@/data/parashot";
import { parashot } from "@/lib/alon";
import { todayIso } from "@/lib/halacha-days";
import { hdate, isoOf, parashaOf, plus, roshHashana, utc } from "@/lib/hebrew-year";
import { ogPage } from "@/lib/og";
import { hebNumeral } from "@/lib/story-labels";

export const dynamic = "force-dynamic";
const description = "כל שבתות השנה בלוח אחד ברוחב המסך: הפרשה, התאריך והציור של כל שבוע.";
export const metadata: Metadata = { title: "לוח הפרשות השנתי", description, openGraph: { title: "לוח הפרשות השנתי", description, images: [ogPage("/calendar/parashot")] } };
const nice = (d: Date) => new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", timeZone: "UTC" }).format(d);
const year = (y: number) => { const s = hebNumeral(y % 1000).replace(/[׳״]/g, ""); return `ה׳${s.slice(0, -1)}״${s.slice(-1)}`; };
export default async function Board({ searchParams }: { searchParams: Promise<{ y?: string }> }) {
  const iso = todayIso(), cur = hdate(utc(iso)).y, ask = Number((await searchParams).y), y = Number.isInteger(ask) && Math.abs(ask - cur) <= 10 ? ask : cur;
  const from = roshHashana(y), to = roshHashana(y + 1), ids = parashot(); let d = plus(from, (6 - from.getUTCDay() + 7) % 7); const rows: { d: Date; he: string; id?: string; img?: string; hol?: boolean }[] = [];
  for (; d < to; d = plus(d, 7)) { const n = parashaOf(d); if (n.length) { const k = ids[n[0] - 1]; rows.push({ d, he: n.map((i) => PARASHOT[i - 1].he).join(", "), id: k?.id, img: k && PARASHA_SCENE[k.id] }); } else { const h = hdate(d), t = h.m.startsWith("Tish") ? (h.d < 3 ? ["ראש השנה", "tishrei"] : h.d === 10 ? ["יום הכיפורים", "yom-kippur"] : h.d < 22 ? ["סוכות", "sukkah"] : ["שמיני עצרת ושמחת תורה", "simchat-torah"]) : h.m.startsWith("Nis") ? ["פסח", "seder"] : h.m.startsWith("Siv") ? ["שבועות", "sinai"] : ["שבת של חג", "shabbat"]; rows.push({ d, he: t[0], img: t[1], hol: true }); } }
  const now = rows.findIndex((r) => isoOf(r.d) >= iso);
  const nav = "press inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent";
  return (
    <main className="mx-auto max-w-5xl px-4 py-8" data-year-board={rows.length}>
      <TopHead t={`לוח הפרשות, ${year(y)}`} d="כל שבתות השנה במקום אחד, לפי הקריאה בארץ ישראל. לוחצים על פרשה וקוראים." up={{ href: "/calendar", label: "לוח השנה" }} />
      <div className="no-print mb-8 mt-6 flex flex-wrap gap-3">{y > cur - 10 && <Link className={nav} href={`/calendar/parashot?y=${y - 1}`}>השנה הקודמת</Link>}{y !== cur && <Link className={nav} href="/calendar/parashot">השנה</Link>}{y < cur + 10 && <Link className={nav} href={`/calendar/parashot?y=${y + 1}`}>השנה הבאה</Link>}<PrintButton label="הדפסת הלוח" /></div>
      <ol className="yb yb-r" aria-label="שבתות השנה">{rows.map((r, i) => { const inner = <>{r.img && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/scenes/${r.img}-s.webp`} alt="" loading={i < 14 ? "eager" : "lazy"} />}<span><b>{r.he}</b><small>{hebNumeral(hdate(r.d).d)} ב{new Intl.DateTimeFormat("he-IL-u-ca-hebrew", { month: "long", timeZone: "UTC" }).format(r.d)} · {nice(r.d)}</small></span></>, p = { className: "yb-c", "data-hol": r.hol || undefined, "data-past": (y === cur && now >= 0 && i < now) || undefined, "data-now": (y === cur && i === now) || undefined }; return <li key={isoOf(r.d)} className="grid">{r.id ? <Link href={`/kids/${r.id}`} {...p}>{inner}</Link> : <div {...p}>{inner}</div>}</li>; })}</ol>
    </main>
  );
}
