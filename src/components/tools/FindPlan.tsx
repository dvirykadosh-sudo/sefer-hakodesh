"use client";

import Link from "next/link";
import { useState } from "react";

type T = 5 | 10 | 20 | 40; type L = "new" | "some" | "deep"; type G = "week" | "practice" | "story" | "text" | "soul";
interface I { t: string; d: string; h: string; m: T[]; l: L[]; g: G }
const A: I[] = [
  { t: "ההלכה היומית", d: "הלכה אחת עם המקור והטעם.", h: "/halacha", m: [5, 10], l: ["new", "some", "deep"], g: "practice" },
  { t: "פסוק ממשלי", d: "פסוק אחד על מידה אחת.", h: "/mishlei", m: [5], l: ["new", "some", "deep"], g: "soul" },
  { t: "ביטויים מהתנ״ך", d: "חמישה ביטויים, ומה פירושם.", h: "/lashon-quiz", m: [5], l: ["new", "some"], g: "text" },
  { t: "סיפור מהפרשה", d: "קצר, ומתאים גם לקריאה עם ילדים.", h: "/kids", m: [5, 10], l: ["new"], g: "story" },
  { t: "עלייה אחת מהפרשה", d: "בכל יום עלייה, ועד שבת מסיימים.", h: "/week", m: [10, 20], l: ["new", "some"], g: "week" },
  { t: "הפרשה עם המפרשים", d: "שניים מקרא ואחד תרגום, ורש״י.", h: "/week", m: [20, 40], l: ["some", "deep"], g: "week" },
  { t: "דבר תורה לשבת", d: "רעיון אחד מהפרשה, מוכן לשולחן.", h: "/dvar", m: [5, 10], l: ["new", "some", "deep"], g: "week" },
  { t: "חק לישראל", d: "תורה, נביאים, משנה, גמרא והלכה של היום.", h: "/chok", m: [20, 40], l: ["some", "deep"], g: "practice" },
  { t: "שולחן ערוך לפי נושא", d: "בוחרים נושא ומגיעים לסימן.", h: "/shulchan-arukh", m: [20, 40], l: ["some", "deep"], g: "practice" },
  { t: "סיפורי התנ״ך", d: "סיפור שלם, בשפה קלה.", h: "/stories", m: [10, 20], l: ["new"], g: "story" },
  { t: "מלכים ונביאים", d: "מי מלך, מתי, ומה אמר עליו הכתוב.", h: "/kings", m: [10, 20], l: ["some", "deep"], g: "story" },
  { t: "שערי לימוד", d: "נושא אחד, מהפסוק ועד המעשה.", h: "/gates", m: [10, 20], l: ["new", "some"], g: "soul" },
  { t: "מאמרים על הפרשה והנביאים", d: "קריאה רצופה, בנחת.", h: "/sifrei/essays", m: [20, 40], l: ["some", "deep"], g: "soul" },
  { t: "תהילים", d: "פרק או יותר, לפי היום בחודש.", h: "/tehillim", m: [5, 10, 20], l: ["new", "some", "deep"], g: "soul" },
  { t: "משנה ברכות", d: "המסכת הראשונה, פרק אחר פרק.", h: "/study/Mishnah_Berakhot.1", m: [10, 20], l: ["new", "some"], g: "text" },
  { t: "הדף היומי", d: "עמוד ומפרשיו, לפי הלוח.", h: "/daily", m: [40], l: ["some", "deep"], g: "text" },
  { t: "מחלוקת אחת לעומק", d: "שתי שיטות, המקורות וההכרעה.", h: "/disputes", m: [20, 40], l: ["some", "deep"], g: "text" },
];
const Q = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
export default function FindPlan() {
  const [m, setM] = useState<T | 0>(0), [l, setL] = useState<L | "">(""), [g, setG] = useState<G | "">("");
  const fit = A.filter((x) => (!m || x.m.includes(m)) && (!l || x.l.includes(l))), best = fit.filter((x) => !g || x.g === g), show = m || l || g ? (best.length ? best : fit) : [];
  const row = <K extends string | number>(t: string, v: K | "" | 0, set: (k: K) => void, o: [K, string][]) => <fieldset><legend className="font-serif text-3xl font-bold">{t}</legend><div className="mt-3 flex flex-wrap gap-2">{o.map(([k, x]) => <button key={k} type="button" aria-pressed={v === k} className={Q} onClick={() => set(k)}>{x}</button>)}</div></fieldset>;
  return (
    <div className="mt-10 space-y-10" data-find>
      {row<T>("כמה זמן יש?", m, setM, [[5, "חמש דקות"], [10, "עשר דקות"], [20, "עשרים דקות"], [40, "יותר"]])}
      {row<L>("מה הרקע?", l, setL, [["new", "מתחילים"], ["some", "למדתי קצת"], ["deep", "לומד קבוע"]])}
      {row<G>("מה מחפשים?", g, setG, [["week", "את הפרשה"], ["practice", "הלכה למעשה"], ["story", "סיפור"], ["text", "ללמוד טקסט"], ["soul", "חיזוק ומידות"]])}
      <div role="status">{show.length > 0 && <>{g && !best.length && <p className="text-lg text-muted">אין התאמה מלאה. אלה הקרובים ביותר לזמן ולרקע שבחרתם.</p>}<ul className="divide-y divide-line border-t border-line">{show.slice(0, 5).map((x) => <li key={x.t}><Link href={x.h} className="block py-5 hover:text-accent"><b className="font-serif text-3xl">{x.t}</b><span className="mt-1 block text-lg text-muted">{x.d}</span></Link></li>)}</ul>{m && l && g ? <p className="mt-4 text-lg">רוצים להתמיד? <Link href="/pace" className="text-accent underline underline-offset-4">קובעים קצב ותאריך סיום</Link>.</p> : null}</>}</div>
    </div>
  );
}
