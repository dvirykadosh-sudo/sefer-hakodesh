import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { HOLIDAYS, KID, parashot } from "@/lib/alon";
import { artName } from "@/lib/kid-words";
import { gregDate, hebrewDate, todayIso } from "@/lib/halacha-days";
import { hdate, isoOf, parashaOf, plus, roshHashana, utc } from "@/lib/hebrew-year";
import { nextHoliday } from "@/lib/holidays";
export const dynamic = "force-dynamic";
const description = "לכל שבוע בשנה: סיפור, חפץ למעגל, יצירה, מילה חדשה ומשימה לבית.";
export const metadata: Metadata = { title: "תוכנית שנתית לגננת", description, openGraph: { title: "תוכנית שנתית לגננת", description, images: [ogPage("/teach/gan")] } };
const CRAFT = ["קולאז׳ מנייר צבעוני", "חומר ובצק", "ציור באצבעות", "הדבקת צמר גפן ובד", "בובת אצבע", "ציור גדול בקבוצה"], MOVE = ["הולכים בשורה לפי הסיפור", "פנטומימה: מנחשים מה אני", "משחק ״קפוא״ עם שיר", "מעבירים את החפץ במעגל"];
export default function Page() {
  const y = hdate(utc(todayIso())).y, start = roshHashana(y), end = roshHashana(y + 1), P = parashot(), rows: { iso: string; day: Date; id: string; he: string }[] = HOLIDAYS.map((h) => { const day = nextHoliday(h.id, isoOf(start)); return { iso: isoOf(day), day, id: h.id, he: h.he }; });
  for (let d = start; d < end; d = plus(d, 1)) if (d.getUTCDay() === 6) { const n = parashaOf(d)[0]; if (n) rows.push({ iso: isoOf(d), day: d, id: P[n - 1].id, he: `פרשת ${P[n - 1].he}` }); }
  rows.sort((a, b) => a.iso.localeCompare(b.iso));
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="תוכנית שנתית לגננת" d={description} up={{ href: "/teach", label: "למורים" }} /><div className="mt-4"><PrintButton label="הדפסת השנה" /></div><ol className="mt-6">{rows.map((r, i) => { const k = KID[r.id] ?? HOLIDAYS.find((h) => h.id === r.id)!.kid; return <li key={r.iso + r.id} className="break-inside-avoid border-b border-line py-5"><p className="text-gold">{hebrewDate(r.day)}, {gregDate(r.day)}</p><h2 className="font-serif text-3xl font-bold"><Link href={`/kids/${r.id}`} className="hover:text-accent">{r.he}</Link></h2><dl className="mt-2 grid gap-x-8 gap-y-1 text-lg sm:grid-cols-2"><div className="sm:col-span-2"><dt className="inline font-bold">סיפור: </dt><dd className="inline">{k.a}</dd></div><div><dt className="inline font-bold">חפץ למעגל: </dt><dd className="inline">{artName(k.mo[0])}</dd></div><div><dt className="inline font-bold">מילה חדשה: </dt><dd className="inline">{k.w[0]}</dd></div><div><dt className="inline font-bold">יצירה: </dt><dd className="inline">{artName(k.mo[1] ?? k.mo[0])}, {CRAFT[i % CRAFT.length]}</dd></div><div><dt className="inline font-bold">תנועה: </dt><dd className="inline">{MOVE[i % MOVE.length]}</dd></div><div className="sm:col-span-2"><dt className="inline font-bold">לבית: </dt><dd className="inline">{k.m}</dd></div></dl></li>; })}</ol></main>;
}
