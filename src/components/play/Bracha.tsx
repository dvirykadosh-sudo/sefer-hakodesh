"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useState } from "react";
import { FOODS, KINDS, NOTE } from "@/data/brachot";
import { itemArt } from "@/data/item-art";
const ALL = FOODS;
const bare = (s: string) => s.replace(/[״׳"' ]/g, "");
/** בוחרים מאכל ומקבלים ברכה ראשונה, ברכה אחרונה ומקור */
export default function Bracha() {
  const [q, setQ] = useState(""), [cur, setCur] = useState(ALL.find((x) => x.t === "רימון")!), hit = bare(q) ? ALL.filter((x) => bare(x.t).includes(bare(q))) : ALL, k = KINDS[cur.k];
  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]" data-bracha={cur.k}>
      <section aria-live="polite" className="rounded-2xl border border-line bg-surface p-6 sm:p-9 lg:sticky lg:top-24">
        {itemArt(cur.t) && <img src={itemArt(cur.t)!} alt="" width={480} height={480} className="item-art" />}
        <p className="text-lg text-muted">על {cur.t}</p><h2 className="font-serif text-6xl font-bold">{k.t}</h2>
        {k.full && <p className="text-source mt-4 text-2xl">בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, {k.full}</p>}
        <p className="mt-5 text-lg"><b>בסוף, אם אכלו או שתו כשיעור:</b> {k.n}</p>
        {NOTE[cur.t] && <p className="mt-3 text-lg leading-relaxed">{NOTE[cur.t]}</p>}
        <p className="mt-4 flex flex-wrap gap-x-8"><Link className="inline-flex min-h-11 items-center text-accent underline underline-offset-4" href={`/study/Shulchan_Arukh,_Orach_Chayim.${k.ref}`}>המקור בשולחן ערוך</Link><Link className="inline-flex min-h-11 items-center text-accent underline underline-offset-4" href="/siddur/al-hamihya">נוסח מעין שלוש</Link></p>
      </section>
      <div><label className="block text-lg">חיפוש מאכל<input type="search" value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3" /></label>
        <p role="status" className="mt-3 text-muted">{hit.length ? `${hit.length} מאכלים` : "המאכל לא ברשימה. שאלו רב, או חפשו שם אחר."}</p>
        <div className="mt-3 flex flex-wrap gap-2">{hit.map((x) => <button key={x.t} type="button" aria-pressed={cur.t === x.t} onClick={() => setCur(x)} className="press min-h-11 rounded-lg border border-line bg-surface px-4 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg">{x.t}</button>)}</div></div>
    </div>
  );
}
