import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { SchoolHead } from "@/components/teach/Handmade";
import { SchoolForm } from "@/components/teach/School";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID_SCENE } from "@/components/ui/PageScene";
import { HOLIDAYS, KID, parashot } from "@/lib/alon";
import LessonNotes from "@/components/teach/LessonNotes";
import { GRADES, lessonOf } from "@/lib/lesson";
import { weekParasha } from "@/lib/week-parasha";

export const dynamic = "force-dynamic";
const description = "בוחרים כיתה ופרשה ומקבלים שיעור מוכן: מה עושים בכל דקה, מה שואלים ומה מדפיסים.";
export const metadata: Metadata = { title: "שיעור מוכן", description, openGraph: { title: "שיעור מוכן", description, images: [ogPage("/teach/lesson")] } };
export default async function LessonPage({ searchParams }: { searchParams: Promise<{ g?: string; p?: string }> }) {
  const sp = await searchParams, all = [...parashot(), ...HOLIDAYS.map((h) => ({ id: h.id, he: h.he, book: "חגים", code: "" }))], cur = (await weekParasha().catch(() => null))?.p.id;
  const p = all.find((x) => x.id === sp.p) ?? all.find((x) => x.id === cur) ?? all[0], g = GRADES.find((x) => String(x.id) === sp.g) ?? GRADES[2], steps = lessonOf(g.id, p.id, (KID[p.id] ?? HOLIDAYS.find((h) => h.id === p.id)!.kid));
  let at = 0;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8" id="teach">
      <div className="no-print"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "שיעור מוכן" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">שיעור מוכן</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
        <nav aria-label="בחירת כיתה" className="les-g">{GRADES.map((x) => <Link key={x.id} href={`/teach/lesson?g=${x.id}&p=${p.id}`} scroll={false} aria-current={x.id === g.id ? "page" : undefined}><b>{x.he}</b><span>גיל {x.ages}</span></Link>)}</nav>
        <form className="mt-5 flex flex-wrap items-end gap-3"><input type="hidden" name="g" value={g.id} /><label className="text-lg">פרשה או חג<select key={p.id} name="p" defaultValue={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{[...new Set(all.map((x) => x.book))].map((b) => <optgroup key={b} label={b}>{all.filter((x) => x.book === b).map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</optgroup>)}</select></label><button className="btn btn-2">הכנה</button><PrintButton label="הדפסת המערך" primary /></form><SchoolForm /></div>
      <article className="les" data-lesson={g.id}>
        <SchoolHead />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="les-h"><img src={`/scenes/${KID_SCENE[p.id] ?? "light-book"}.webp`} alt="" /><div><p>{g.he} · {g.min} דקות</p><h2>{p.book === "חגים" ? p.he : `פרשת ${p.he}`}</h2></div></div>
        <div className="les-bar" aria-hidden>{steps.map((s, i) => <i key={s.t} style={{ flexGrow: s.m, background: ["#a4303a", "#8f5c0c", "#2f7a4f", "#1f5f9a", "#6a3f8a", "#24707a"][i] }}>{s.m}</i>)}</div>
        <ol>{steps.map((s, i) => { const from = at; at += s.m; return (
          <li key={s.t} style={{ ["--c" as string]: ["#a4303a", "#8f5c0c", "#2f7a4f", "#1f5f9a", "#6a3f8a", "#24707a"][i] }}><div className="les-t"><b>{from}</b><span>עד {at}</span></div><div><h3>{s.t}</h3>
            {s.hide ? <ol className="les-q">{s.x.map((q, j) => <li key={q}>{q} <em>{s.hide![j]}</em></li>)}</ol> : s.x.map((x) => <p key={x}>{x}</p>)}
            {s.link && <p className="les-l no-print">{s.link.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</p>}</div></li>); })}</ol>
        <LessonNotes />
      </article>
    </main>
  );
}
