"use client";

import Link from "next/link";
import { dailyGoalStore } from "@/components/study/ReadingAids";
import BookCover from "@/components/ui/BookCover";
import { useClientValue } from "@/lib/local-store";
import { completedBooks } from "@/lib/plans";
import { learningStreak } from "@/lib/progress";
import { dayKey, statsStore } from "@/lib/stats";

const DAYS = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
/** העץ: כל שבוע שלמדו בו מוסיף ענף, וכל יום באותו שבוע מוסיף עלה */
function Tree({ weeks }: { weeks: number[] }) {
  const l = weeks.slice(-36), top = 40 + l.length * 5.6;
  return (
    <svg viewBox="0 0 320 300" className="mx-auto w-full max-w-sm" role="img" aria-label={l.length ? `עץ עם ${l.length === 1 ? "ענף אחד" : `${l.length} ענפים`}` : "שתיל לפני הענף הראשון"}>
      <ellipse cx="160" cy="284" rx="120" ry="12" fill="#6b4a26" opacity=".45" />
      <path d={`M150 284Q157 ${284 - top / 2} 159 ${284 - top}L161 ${284 - top}Q163 ${284 - top / 2} 170 284Z`} fill="#7a5227" />
      {l.map((n, i) => { const y = 284 - 34 - i * 5.6, s = i % 2 ? 1 : -1, len = 34 + 74 * Math.sin(((i + 4) / (l.length + 7)) * Math.PI), x = 160 + s * len, e = y - 16 - len * 0.42, c = 160 + s * len * 0.45, cy = y - 4; return <g key={i}><path d={`M160 ${y}Q${c} ${cy} ${x} ${e}`} stroke="#7a5227" strokeWidth="2.6" fill="none" />{Array.from({ length: Math.min(7, n) }, (_, k) => { const t = 1 - k * 0.13, q = 1 - t, lx = q * q * 160 + 2 * q * t * c + t * t * x, ly = q * q * y + 2 * q * t * cy + t * t * e; return <ellipse key={k} cx={lx} cy={ly + (k % 2 ? 7 : -6)} rx="10" ry="6" fill={k % 3 ? "#5f8f45" : "#86b05c"} transform={`rotate(${s * (k % 2 ? 28 : -32)} ${lx} ${ly})`} />; })}</g>; })}
      {!l.length && <><ellipse cx="150" cy="240" rx="9" ry="5" fill="#86b05c" transform="rotate(30 150 240)" /><ellipse cx="170" cy="238" rx="9" ry="5" fill="#5f8f45" transform="rotate(-30 170 238)" /></>}
    </svg>
  );
}
/** הלימוד במראה: עץ השבועות, שרשרת הנרות, נר היעד וערימת הספרים שסיימתם */
export default function MyGrowth() {
  const s = statsStore.use(), goal = dailyGoalStore.use(), streak = useClientValue(learningStreak, null), min = Math.round(s.minutes[dayKey()] ?? 0);
  const per = new Map<number, number>();
  for (const [d, m] of Object.entries(s.minutes)) if (m > 0) { const w = Math.floor((Date.parse(`${d}T12:00:00Z`) / 86_400_000 + 4) / 7); per.set(w, (per.get(w) ?? 0) + 1); }
  const weeks = [...per].sort((a, b) => a[0] - b[0]).map((x) => x[1]), done = completedBooks(s).map((x) => x.book).slice(-9), today = new Date().getDay(), left = goal ? Math.max(0, 1 - min / goal) : 1;
  return (
    <section className="my-10" aria-labelledby="growth" data-growth={weeks.length}>
      <h2 id="growth" className="font-serif text-4xl font-bold">הלימוד שלכם גדל</h2>
      <div className="mt-6 grid items-end gap-10 md:grid-cols-2">
        <div><Tree weeks={weeks} /><p className="mt-3 text-center text-lg">{weeks.length ? "בכל שבוע של לימוד צומח ענף, ובכל יום עלה." : "אחרי הלימוד הראשון יצמח כאן ענף."}</p></div>
        <div className="space-y-8">
          <div><h3 className="font-serif text-2xl font-bold">שבעת הימים האחרונים</h3><div className="candles mt-4" role="img" aria-label={streak ? `למדתם ב-${streak.week.filter(Boolean).length} מתוך שבעת הימים האחרונים` : "שבעת הימים האחרונים"}>{Array.from({ length: 7 }, (_, i) => <span key={i} data-lit={streak?.week[i] || undefined}><i /><b>{streak ? DAYS[(today - 6 + i + 7) % 7] : ""}</b></span>)}</div></div>
          <div className="flex items-end gap-6"><div className="melt" aria-hidden data-done={(goal > 0 && !left) || undefined}><i style={{ height: `${18 + 82 * left}%` }} /></div><div><h3 className="font-serif text-2xl font-bold">הנר של היום</h3><p role="status" className="mt-1 text-lg leading-relaxed">{!goal ? "בוחרים יעד בדקות במסך הלימוד, והנר יתקצר ככל שתלמדו." : left ? `למדתם ${min} מתוך ${goal} דקות.` : "הגעתם ליעד של היום. כל הכבוד!"}</p></div></div>
        </div>
      </div>
      {done.length > 0 && <div className="mt-10"><h3 className="font-serif text-2xl font-bold">הספרים שסיימתם</h3><div className="pile mt-4">{done.map((b) => <BookCover key={b.en} en={b.en} he={b.he} corpus={b.corpus} group={b.group} />)}</div></div>}
      <p className="mt-6 flex flex-wrap gap-x-8 text-lg">{[["/wall", "חומת התנ״ך"], ["/wall/shas", "חומת הש״ס"]].map(([u, t]) => <Link key={u} href={u} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</p>
    </section>
  );
}
