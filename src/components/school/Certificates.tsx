"use client";

import { useState } from "react";
import PrintButton from "./PrintButton";
import { FramePicker, SchoolHead } from "@/components/teach/Handmade";

const FOR = ["התמדה בלימוד", "קריאה יפה בתורה", "ידיעת פרשות השבוע", "לימוד משנה בעל פה", "סיום חומש", "מידות טובות ועזרה לחברים"];
const F = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg";

/** תעודות הצטיינות לכיתה: שם בכל שורה, תעודה לכל שם. השמות נשארים בדף ואינם נשמרים */
export default function Certificates({ date }: { date: string }) {
  const [names, setNames] = useState(""), [why, setWhy] = useState(FOR[0]), [by, setBy] = useState(""), [place, setPlace] = useState(""), [frame, setFrame] = useState("gold");
  const list = names.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 60);
  return (
    <>
      <form className="no-print mt-8 grid gap-5 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <label className="block text-lg sm:row-span-3">שמות התלמידים, שם בכל שורה<textarea value={names} onChange={(e) => setNames(e.target.value)} rows={8} autoComplete="off" className={`${F} py-2`} data-names /></label>
        <label className="block text-lg">על מה התעודה<input value={why} onChange={(e) => setWhy(e.target.value)} list="cert-for" maxLength={60} className={F} /></label>
        <datalist id="cert-for">{FOR.map((x) => <option key={x} value={x} />)}</datalist>
        <label className="block text-lg">שם המורה<input value={by} onChange={(e) => setBy(e.target.value)} maxLength={40} autoComplete="off" className={F} /></label>
        <label className="block text-lg">בית הספר או הכיתה<input value={place} onChange={(e) => setPlace(e.target.value)} maxLength={50} autoComplete="off" className={F} /></label>
      </form>
      <p role="status" className="no-print mt-4 text-muted">{list.length ? `${list.length} תעודות מוכנות להדפסה` : "זו דוגמה. כתבו שמות כדי להכין תעודות."}</p>
      <div className="no-print mt-6"><FramePicker value={frame} on={setFrame} /></div>
      <div className="no-print mt-6"><PrintButton label="הדפסת התעודות" primary /></div>
      <div className="mt-8 space-y-8" data-certs>
        {(list.length ? list : ["ישראל ישראלי"]).map((n, i) => (
          <article key={i} className={`award cf cf-${frame}`} aria-label={`תעודה: ${n}`}>
            <SchoolHead />
            <p className="text-lg">בס״ד</p>
            <h2 className="font-serif text-4xl font-bold sm:text-6xl">תעודת הצטיינות</h2>
            <p className="mt-4 text-xl">התעודה ניתנת בשמחה ל</p>
            <p className="award-name font-serif text-4xl font-bold sm:text-5xl">{n}</p>
            <p className="mt-4 text-xl">על</p>
            <p className="font-serif text-3xl font-bold">{why || FOR[0]}</p>
            <p className="mt-6 font-serif text-xl">יהי רצון שתזכו להגדיל תורה ולהאדירה</p>
            <div className="mt-8 flex flex-wrap justify-between gap-4 text-lg"><span>{date}</span>{place && <span>{place}</span>}<span>{by ? `המורה: ${by}` : "חתימה: ____________"}</span></div>
          </article>
        ))}
      </div>
    </>
  );
}
