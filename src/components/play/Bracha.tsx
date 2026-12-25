"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useState } from "react";
import { itemArt } from "@/data/item-art";
const KINDS: Record<string, { t: string; n: string; full: string; ref: string }> = {
  M: { t: "המוציא", n: "ברכת המזון", full: "הַמּוֹצִיא לֶחֶם מִן הָאָרֶץ", ref: "167" },
  Z: { t: "מזונות", n: "מעין שלוש, על המחיה", full: "בּוֹרֵא מִינֵי מְזוֹנוֹת", ref: "208" },
  G: { t: "הגפן", n: "מעין שלוש, על הגפן", full: "בּוֹרֵא פְּרִי הַגֶּפֶן", ref: "202" },
  E: { t: "העץ", n: "בורא נפשות", full: "בּוֹרֵא פְּרִי הָעֵץ", ref: "202" },
  S: { t: "העץ", n: "מעין שלוש, על העץ", full: "בּוֹרֵא פְּרִי הָעֵץ", ref: "202" },
  A: { t: "האדמה", n: "בורא נפשות", full: "בּוֹרֵא פְּרִי הָאֲדָמָה", ref: "203" },
  H: { t: "שהכול", n: "בורא נפשות", full: "שֶׁהַכֹּל נִהְיָה בִּדְבָרוֹ", ref: "204" },
  R: { t: "מזונות", n: "בורא נפשות", full: "בּוֹרֵא מִינֵי מְזוֹנוֹת", ref: "208.7" },
  Q: { t: "שואלים רב", n: "תלוי במאכל", full: "", ref: "168" },
};
const LIST: [string, string][] = [
  ["M", "לחם,חלה,פיתה,לחמנייה,מצה בפסח"], ["Z", "עוגה,עוגיות,פסטה,קוסקוס,פתיתים,אטריות,קרקר,סופגנייה,פנקייק,דייסת סולת,דייסת שיבולת שועל,חיטה מבושלת,קוגל אטריות"], ["G", "יין,מיץ ענבים"],
  ["S", "ענבים,צימוקים,תאנה,רימון,זיתים,תמר"], ["E", "תפוח,אגס,תפוז,קלמנטינה,אשכולית,פומלה,אפרסק,נקטרינה,שזיף,משמש,דובדבן,מנגו,אבוקדו,ליצ׳י,קיווי,אפרסמון,אגוז מלך,שקדים,פקאן,קשיו,פיסטוק"],
  ["A", "מלפפון,עגבנייה,גזר,פלפל,חסה,כרוב,כרובית,ברוקולי,קישוא,חציל,סלק,צנון,תפוח אדמה,צ׳יפס,בטטה,דלעת,אבטיח,מלון,בננה,אננס,תות שדה,תירס,פופקורן,אפונה,שעועית,עדשים,גרגירי חומוס,בוטנים,גרעיני חמנייה,גרעיני דלעת"],
  ["H", "מים,תה,קפה,בירה,מיץ תפוזים,מיץ תפוחים,חלב,גבינה,יוגורט,ביצה,בשר,עוף,דג,שוקולד,סוכרייה,גלידה,פטריות,טופו,דבש,חלבה"], ["R", "אורז מבושל"], ["Q", "פיצה,מלאווח,ג׳חנון,בורקס,קורנפלקס,גרנולה,מצה בשאר השנה,פפאיה,שניצל"],
];
const NOTE: Record<string, string> = {
  "אורז מבושל": "רק הברכה שלפניו כברכת המזונות. כך נפסק בשולחן ערוך סימן ר״ח, סעיף ז.", פיצה: "תלוי בבצק ובכמות, ונחלקו בכך הפוסקים.", מלאווח: "נחלקו בו פוסקי זמננו.", "ג׳חנון": "נחלקו בו פוסקי זמננו.", בורקס: "כחטיף מברכים מזונות. מי שקובע עליו סעודה מברך המוציא.", קורנפלקס: "תלוי איך עשו אותו, מגרעיני תירס או מקמח.", גרנולה: "תלוי בדרך ההכנה ובמה שהוא העיקר.", "מצה בשאר השנה": "מנהג ספרדים רבים לברך מזונות, ומנהג אשכנזים המוציא.", פפאיה: "נחלקו אם היא עץ או ירק.", "שניצל": "תלוי בציפוי: כשהוא דק ובא רק לבשר, הוא טפל לו.",
  "צ׳יפס": "כשרואים שזה תפוח אדמה.", עוגה: "מי שקובע עליה סעודה שואל מתי מברכים המוציא.", יין: "היין פוטר גם שאר משקים ששותים איתו.", "תות שדה": "הוא אינו גדל על עץ.", בננה: "הגזע שלה מתחדש ואינו עץ, ולכן האדמה.", פטריות: "הן אינן יונקות מן הקרקע כמו ירק.",
};
const ALL = LIST.flatMap(([k, s]) => s.split(",").map((t) => ({ k, t })));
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
