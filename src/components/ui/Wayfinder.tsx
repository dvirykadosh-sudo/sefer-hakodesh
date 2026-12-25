"use client";

import Link from "next/link";
import { useState } from "react";

const QS: [key: "w" | "t" | "s", q: string, opts: [string, string][]][] = [
  ["w", "בשביל מי?", [["me", "בשבילי"], ["kids", "עם הילדים"], ["class", "לכיתה"], ["shul", "לבית הכנסת"]]],
  ["s", "מה תרצו?", [["learn", "ללמוד"], ["pray", "להתפלל"], ["find", "למצוא משהו"], ["make", "להדפיס או ליצור"]]],
  ["t", "כמה זמן יש?", [["1", "דקה"], ["10", "עשר דקות"], ["60", "חצי שעה ויותר"]]],
];
/** [כתובת, שם, למה כאן, למי, מה, כמה זמן] */
const TO: [string, string, string, string, string, string][] = [
  ["/halacha", "ההלכה היומית", "הלכה אחת ליום, עם הטעם", "me shul", "learn", "1 10"], ["/week", "פרשת השבוע", "עלייה אחר עלייה, עם המפרשים", "me shul", "learn", "10 60"], ["/study/Genesis.1", "להתחיל בבראשית", "התנ״ך עם כל המפרשים", "me", "learn", "60"], ["/sifrei", "ספרי הקודש", "מאמרים רצופים לקריאה", "me", "learn", "10 60"], ["/sayings", "ניבים מהמקורות", "מאיפה באו המילים שלנו", "me kids class", "learn find", "1"],
  ["/siddur", "הסידור", "עם מה שאומרים היום", "me shul kids", "pray", "1 10 60"], ["/tehillim", "תהילים", "לפי יום, נושא או שם", "me shul", "pray", "1 10 60"], ["/bracha", "מה מברכים?", "כותבים מאכל ורואים את הברכה", "me kids class", "pray find", "1"], ["/family/bless", "ברכת הבנים", "עם שמות הילדים", "kids", "pray make", "1"],
  ["/ask", "לשאול שאלה", "תשובה עם מקורות", "me class", "find", "1 10"], ["/pesukim", "כלי פסוקים", "מוצאים פסוק גם מזיכרון חלקי", "me class", "find", "1 10"], ["/shabbat", "זמני שבת", "לפי העיר שלכם", "me shul kids", "find", "1"], ["/search", "חיפוש בכל הספרייה", "מילה או ביטוי", "me class shul", "find", "10 60"],
  ["/kids", "סיפורי התורה", "סיפור מצויר לכל פרשה", "kids class", "learn", "1 10"], ["/family", "עשר דקות עם הילדים", "מספרים, שואלים ועושים", "kids", "learn", "10"], ["/play", "משחקים", "זיכרון, פאזל ומבוך", "kids class", "learn", "10 60"], ["/alon", "עלון פרשה", "לפי גיל, עם ציור לצביעה", "kids class shul", "make", "1 10"],
  ["/teach", "כלים למורים", "מערכים, דפי עבודה ומבחנים", "class", "learn make", "10 60"], ["/teach/class", "כלי כיתה", "הגרלה, שעון וניקוד", "class", "find make", "1"], ["/gabbai", "דף לגבאי", "עליות וזמנים בעמוד אחד", "shul", "make find", "10"], ["/invite", "בית הדפוס", "הזמנות ומודעות", "me shul class", "make", "10"], ["/calendar/wall", "לוח שנה לתלייה", "ציור לכל חודש", "me kids class shul", "make", "1 10"], ["/dvar/write", "לכתוב דבר תורה", "חמישה שלבים", "me shul", "make", "60"], ["/booklet", "חוברת לימוד", "לכל חומש", "class me", "make", "60"], ["/machzor", "המחזור", "חגים, צומות וסליחות", "me shul", "pray", "60"],
];
/** שלוש שאלות, ושלושה דפים שמתאימים */
export default function Wayfinder() {
  const [a, setA] = useState<Record<string, string>>({}), all = QS.every(([k]) => a[k]);
  const has = (s: string, v?: string) => !!v && s.split(" ").includes(v);
  const best = all ? TO.map((x) => ({ x, n: (has(x[3], a.w) ? 2 : 0) + (has(x[4], a.s) ? 3 : 0) + (has(x[5], a.t) ? 1 : 0) })).sort((p, q) => q.n - p.n).slice(0, 3).map((r) => r.x) : [];
  return (
    <section aria-label="שלוש שאלות" className="w-full text-start" data-wayfinder>
      <div className="space-y-6">{QS.map(([k, q, opts]) => <fieldset key={k}><legend className="font-serif text-2xl font-bold">{q}</legend><div className="mt-2 flex flex-wrap gap-2">{opts.map(([v, t]) => <button key={v} type="button" aria-pressed={a[k] === v} onClick={() => setA({ ...a, [k]: v })} className="press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg">{t}</button>)}</div></fieldset>)}</div>
      <div role="status" className="mt-8">{all && <ul className="grid gap-4 sm:grid-cols-3">{best.map(([u, t, why]) => <li key={u}><Link href={u} className="press block h-full rounded-xl border-2 border-gold bg-surface p-5 hover:bg-surface-2"><span className="block font-serif text-2xl font-bold">{t}</span><span className="mt-1 block text-muted">{why}</span></Link></li>)}</ul>}</div>
    </section>
  );
}
