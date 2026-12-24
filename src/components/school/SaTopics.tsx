"use client";

import Link from "next/link";
import { useState } from "react";
import DATA from "@/data/sa-topics.json";
import { createLocalStore } from "@/lib/local-store";
import { hebNumeral } from "@/lib/story-labels";

const done = createLocalStore<string[]>("sefer:sa-done", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string") : []));
/** מילים של יום יום שמובילות לנושא */
const WORDS: [RegExp, string][] = [
  [/בשר בחלב/, "חלבי בשרי גבינה מטבח"], [/תולעים/, "חרקים ירקות פירות בדיקה"], [/הכשר כלים/, "סיר טבילה מקווה"], [/אבילות|קריעה|אנינות/, "שבעה אבל פטירה קדיש אזכרה"], [/ביקור חולים/, "חולה רופא בית חולים"], [/צדקה/, "כסף עניים מעשר תרומה"], [/מילה/, "ברית תינוק"], [/פדיון בכור/, "בן בכור תינוק"], [/כבוד אב/, "הורים אמא אבא"], [/ברכת הפירות/, "ברכה אוכל שהכל"], [/^הלכות סעודה/, "ברכת המזון לחם"], [/נטילת ידים/, "ידיים לחם"], [/הנהגת האדם/, "בוקר מודה אני"], [/^הלכות תפילה/, "עמידה שחרית מנחה ערבית מניין"], [/^הלכות שבת/, "מלאכה נרות קידוש הבדלה חשמל בישול"], [/שאר ברכות/, "תפילת הדרך גשם ברק"], [/^הלכות פסח/, "חמץ מצה סדר קטניות"], [/מגילה/, "פורים משלוח מנות"], [/לולב/, "ארבעת המינים אתרוג סוכות"], [/תענית/, "צום"], [/אבידה/, "מצאתי השבת אבדה"], [/אונאה/, "קנייה מכירה מחיר חנות"], [/שכירות פועלים/, "עבודה משכורת עובד"], [/^הלכות שוכר/, "שכירות דירה"], [/נזקי שכנים/, "רעש בניין שכן"], [/נזיקין|נזקי ממון|חובל/, "נזק תאונה פיצוי"], [/גניבה|גזילה/, "גנב העתקה"], [/הלואה|ריבית/, "חוב כסף בנק"], [/קידושין|כתובות/, "חתונה חופה"], [/גיטין/, "גירושין"], [/נחלות/, "ירושה צוואה"], [/נדרים|שבועות/, "הבטחה בלי נדר"], [/תלמוד תורה|מלמדים/, "לימוד מורה בית ספר"], [/גילוח/, "זקן תספורת"], [/קעקע/, "קעקוע"],
];
const words = (t: string) => t + " " + WORDS.filter(([r]) => r.test(t)).map((x) => x[1]).join(" ");

export default function SaTopics() {
  const [q, setQ] = useState(""), [open, setOpen] = useState("");
  const set = new Set(done.use());
  const want = q.trim().split(/\s+/).filter(Boolean);
  const books = DATA.map((b) => ({ ...b, t: (b.t as [string, number, number][]).filter(([t]) => want.every((w) => words(t).includes(w))) }));
  const n = [...set].filter((x) => x.startsWith("Orach_Chayim.")).length;
  const toggle = (id: string) => done.set((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  return (
    <>
      <label className="mt-8 block max-w-md">חיפוש במילים פשוטות<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="הורים, עבודה, חתונה" className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3 text-lg" data-saq /></label>
      <p className="mt-4 text-lg" role="status">{n ? `סיימתם ${n} מתוך 697 סימנים באורח חיים` : "סמנו כל סימן שלמדתם, וההתקדמות תישמר במכשיר."}</p>
      {books.map((b) => b.t.length > 0 && (
        <section key={b.b} className="mt-12" aria-labelledby={`s-${b.b}`}>
          <h2 id={`s-${b.b}`} className="font-serif text-4xl font-bold">{b.he}</h2><p className="mt-1 text-lg text-muted">{b.sub}</p>
          <ul className="mt-3" data-sa>{b.t.map(([t, a, z]) => {
            const id = `${b.b}.${t}`, on = open === id;
            return (
              <li key={id} className="border-b border-line">
                <h3><button type="button" aria-expanded={on} onClick={() => setOpen(on ? "" : id)} className="flex min-h-14 w-full items-center justify-between gap-4 text-start font-serif text-xl font-bold hover:text-accent"><span>{t}</span><span className="font-sans text-base font-normal text-muted">{a === z ? `סימן ${hebNumeral(a)}` : `סימנים ${hebNumeral(a)} עד ${hebNumeral(z)}`}</span></button></h3>
                {on && <ul className="grid grid-cols-2 gap-x-6 pb-5 sm:grid-cols-4">{Array.from({ length: z - a + 1 }, (_, i) => a + i).map((s) => { const k = `${b.b}.${s}`; return <li key={s} className="flex items-center gap-2"><label className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center"><input type="checkbox" checked={set.has(k)} onChange={() => toggle(k)} className="h-5 w-5" aria-label={`למדתי סימן ${hebNumeral(s)}`} /></label><Link prefetch={false} href={`/study/${encodeURIComponent(`Shulchan_Arukh,_${k}`)}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">סימן {hebNumeral(s)}</Link></li>; })}</ul>}
              </li>
            );
          })}</ul>
        </section>
      ))}
      {books.every((b) => !b.t.length) && <p className="mt-8 text-lg">לא נמצא נושא. אפשר לנסות מילה אחרת, או <Link href="/search" className="text-accent underline underline-offset-4">לחפש בכל הספרייה</Link>.</p>}
    </>
  );
}
