"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import PrintButton from "@/components/school/PrintButton";
import { createLocalStore } from "@/lib/local-store";

const store = createLocalStore<{ place: string; ded: string }>("sefer:alon", { place: "", ded: "" });

/** בחירת גיל ופרשה, שם בית הכנסת או הכיתה והקדשה. השמות נשמרים רק במכשיר */
export default function AlonTools({ ages, age, list, id, n, kit, cover }: { ages: { id: string; he: string }[]; age: string; list: { id: string; he: string; book: string }[]; id: string; n: number; kit: string; cover: boolean }) {
  const s = store.use();
  const router = useRouter();
  const to = (g: string, p: string, k = 0, t = kit, c = cover) => `/alon?g=${g}&p=${p}${k ? `&n=${k}` : ""}${t === "classic" ? "" : `&t=${t}`}${c ? "&c=1" : ""}`;
  useEffect(() => {
    document.querySelectorAll<HTMLElement>("[data-al-place]").forEach((e) => { e.textContent = s.place; e.hidden = !s.place; });
    document.querySelectorAll<HTMLElement>("[data-al-ded]").forEach((e) => { e.textContent = s.ded; e.hidden = !s.ded; });
  }, [s, age, id, n, cover]);
  const input = "mt-1 block min-h-11 w-full rounded-lg border border-line bg-bg px-3";
  return (
    <div className="no-print mt-8">
      <nav aria-label="בחירת גיל" className="flex flex-wrap gap-2">
        {ages.map((a) => <Link key={a.id} href={to(a.id, id)} scroll={false} aria-current={a.id === age ? "page" : undefined} className={`press inline-flex min-h-12 items-center rounded-lg border px-5 font-semibold ${a.id === age ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`} data-age={a.id}>{a.he}</Link>)}
      </nav>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label>פרשה או חג
          <select className={input} value={id} onChange={(e) => router.push(to(age, e.target.value), { scroll: false })}>
            {[...new Set(list.map((p) => p.book))].map((b) => <optgroup key={b} label={b}>{list.filter((p) => p.book === b).map((p) => <option key={p.id} value={p.id}>{p.he}</option>)}</optgroup>)}
          </select>
        </label>
        <label>בית הכנסת, הכיתה או המשפחה<input className={input} maxLength={40} value={s.place} onChange={(e) => store.set((v) => ({ ...v, place: e.target.value }))} placeholder="יופיע בראש העלון" /></label>
        <label>הקדשה<input className={input} maxLength={70} value={s.ded} onChange={(e) => store.set((v) => ({ ...v, ded: e.target.value }))} placeholder="לעילוי נשמת, לרפואת" /></label>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="עיצוב העלון">{([["classic", "קלאסי"], ["modern", "מודרני"], ["festive", "חגיגי"]] as const).map(([k, t]) => <Link key={k} href={to(age, id, n, k)} scroll={false} aria-current={k === kit ? "true" : undefined} className="btn btn-2" data-kit-pick={k}>{t}</Link>)}<Link href={to(age, id, n, kit, !cover)} scroll={false} className="btn btn-2" data-cover-toggle>{cover ? "בלי שער" : "עם שער מצויר"}</Link></div>
      <p className="mt-4 flex flex-wrap gap-x-8"><Link href="/alon/mine" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לבנות עלון משלכם</Link><Link href={`/alon/fold?p=${id}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">עלון מקופל לשלושה</Link></p>
      <div className="mt-5 flex flex-wrap gap-3">
        <PrintButton label="הדפסת העלון" primary />
        <Link href={to(age, id, n + 1)} scroll={false} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent" data-al-next>החלפת הסיפור והחידות</Link>
      </div>
    </div>
  );
}
