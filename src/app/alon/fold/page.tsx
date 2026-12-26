import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PrintButton from "@/components/school/PrintButton";
import { Art } from "@/components/teach/Sheets";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID_SCENE } from "@/components/ui/PageScene";
import { alonStory, HOLIDAYS, kidTopic, parashot } from "@/lib/alon";
import { parseIso, todayIso } from "@/lib/halacha-days";
import { softName } from "@/lib/puzzles";
import { getStory, storyRef } from "@/lib/stories";
import { bookHe, hebNumeral } from "@/lib/story-labels";
import { weekReading } from "@/lib/week-parasha";
import { CITIES, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";

export const dynamic = "force-dynamic";
const description = "עלון של דף אחד, שמדפיסים משני הצדדים ומקפלים לשלושה.";
export const metadata: Metadata = { title: "עלון מקופל", description, openGraph: { title: "עלון מקופל", description, images: [ogPage("/alon/fold")] } };
export default async function FoldPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const sp = await searchParams, week = await weekReading().catch(() => null), cur = week?.list[0]?.p.id ?? "bereshit", id = kidTopic(sp.p ?? "") ? sp.p! : cur, t = kidTopic(id)!, k = t.kid, all = parashot(), p = all.find((x) => x.id === id), hol = HOLIDAYS.find((h) => h.id === id);
  const st = hol ? getStory(hol.story)! : alonStory(p!.code, id, 0, false), now = !!week?.list.some((x) => x.p.id === id), fri = nextFriday(parseIso(todayIso())!);
  const times = now ? ["jerusalem", "tel-aviv", "haifa", "beer-sheva"].flatMap((c) => { const x = CITIES.find((y) => y.id === c); if (!x) return []; const s = shabbatTimes(fri, x); return [[x.he, fmtTime(s.candles, x.tz), fmtTime(s.havdalah, x.tz)]]; }) : [];
  return (
    <main id="tprint" className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/alon", label: "עלון שבועי" }, { label: "עלון מקופל" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">עלון מקופל</h1><p className="mt-4 text-lg text-muted">{description} הדפסה לרוחב, היפוך בצד הקצר.</p>
        <form className="mt-6 flex flex-wrap items-end gap-3"><label className="text-lg">פרשה או חג<select key={id} name="p" defaultValue={id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3"><optgroup label="חגים ומועדים">{HOLIDAYS.map((h) => <option key={h.id} value={h.id}>{h.he}</option>)}</optgroup>{[...new Set(all.map((x) => x.book))].map((b) => <optgroup key={b} label={b}>{all.filter((x) => x.book === b).map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</optgroup>)}</select></label><button className="btn btn-2">הכנה</button><PrintButton label="הדפסה" primary /></form></div>
      <div className="alf" data-fold>
        {/* מבחוץ: מימין הלשון שנכנסת פנימה, באמצע הגב, ומשמאל השער */}
        <section className="tp" aria-label="הצד החיצוני">
          <div><h3>חידות לדרך</h3><ol>{k.q.map(([q]) => <li key={q}>{q}</li>)}</ol><h3>לשבוע הזה</h3><p>{k.m}</p><div className="alf-i"><Art k={k.mo[0]} /></div><p className="alf-a">תשובות: {k.q.map((x, i) => `${i + 1}. ${x[1]}`).join(" · ")}</p></div>
          <div style={{ justifyContent: "center", textAlign: "center" }}>{times.length > 0 && <><h3>זמני השבת</h3><table><thead><tr><th>עיר</th><th>כניסה</th><th>יציאה</th></tr></thead><tbody>{times.map((r) => <tr key={r[0]}>{r.map((x) => <td key={x}>{x}</td>)}</tr>)}</tbody></table></>}<h3>לשאול ליד השולחן</h3><p>{k.d}</p><div className="alf-i"><Art k={k.mo[2] ?? k.mo[0]} /></div><p style={{ marginTop: "auto", fontSize: "9pt" }}>ספר הקודש. יש בדף דברי תורה, נא לשמור על קדושתו.</p></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="alf-c"><img src={`/scenes/${KID_SCENE[id] ?? "shabbat"}.webp`} alt="" /><div><p>{hol ? "עלון לחג" : "עלון לשבת"}</p><h2>{t.title}</h2></div></div>
        </section>
        <section className="tp" aria-label="הצד הפנימי">
          <div><h3>הסיפור</h3><p>{k.a}</p><p>{k.b}</p><div className="alf-i"><Art k={k.mo[1] ?? k.mo[0]} /></div><blockquote style={{ marginTop: "auto", fontSize: "14pt", fontWeight: 600 }}>{softName(k.v[3])}<cite>{bookHe(k.v[0])} {hebNumeral(k.v[1])}, {hebNumeral(k.v[2])}</cite></blockquote></div>
          <div><h3>{st.t}</h3><p style={{ fontSize: "10pt" }}>{storyRef(st)}</p><p>{st.tale}</p><div className="alf-i"><Art k="book" /></div></div>
          <div><h3>מה למדו מכאן</h3><p>{st.learn}</p><h3>ההלכה</h3><p>{st.hal}</p><div className="alf-i"><Art k="menorah" /></div><p style={{ marginTop: "auto", fontSize: "9.5pt" }}>הסיכום ללימוד. למעשה שואלים רב.</p></div>
        </section>
      </div>
    </main>
  );
}
