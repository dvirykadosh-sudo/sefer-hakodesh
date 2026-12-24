"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useState } from "react";
import { chapterNotesStore, dueStars, markReviewed, mostRepeated, nextReviewAt, starredStore, visitsStore } from "@/lib/study-extras";
import { freezeCandidate, freezeYesterday, loadDays, loadFreezes } from "@/lib/progress";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { useClientValue } from "@/lib/local-store";
import { toast } from "@/lib/toast";
import MySuggestions from "./MySuggestions";

const box = "animate-fade-up rounded-3xl border border-line bg-surface p-5 shadow-sm";

/** קטעים בכוכב + חזרה מרווחת, הפרקים שחזרתם אליהם, המחברות, והקפאת רצף */
export default function MeStudyExtras() {
  const starred = starredStore.use();
  const visits = visitsStore.use();
  const notes = chapterNotesStore.use();
  const [now] = useState(() => Date.now());
  const all = Object.values(starred).sort((a, b) => b.at - a.at);
  const due = dueStars(starred, now);
  const repeated = mostRepeated(visits, 6).filter((r) => r.times > 1);
  const notebook = Object.entries(notes).sort((a, b) => b[1].at - a[1].at);
  const [freezeTick, setFreezeTick] = useState(0);
  const freeze = useClientValue(() => (freezeTick >= 0 ? freezeCandidate(new Set(loadDays()), loadFreezes()) : null), null);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {freeze && (
        <section className={`${box} border-gold/60 lg:col-span-2`} data-streak-freeze>
          <p className="font-semibold">פספסתם אתמול? אפשר להקפיא את הרצף</p>
          <p className="mt-1 text-sm text-muted">הקפאה אחת בשבוע שומרת על הרצף ביום שלא יצא ללמוד (היום המוקפא לא נספר בו, אבל גם לא שובר אותו).</p>
          <button
            type="button"
            onClick={() => {
              if (freezeYesterday()) toast("הרצף נשמר — אתמול הוקפא", "🧊");
              setFreezeTick((t) => t + 1);
            }}
            className="press mt-3 rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-bg"
          >
            הקפאת אתמול
          </button>
        </section>
      )}

      <section className={box} data-starred aria-labelledby="starred-h">
        <h2 id="starred-h" className="font-serif text-xl font-bold">
          קטעים חשובים {all.length > 0 && <span className="text-sm text-muted">({all.length})</span>}
        </h2>
        {all.length === 0 ? (
          <p className="mt-2 text-sm text-muted">במסך הלימוד לוחצים ☆ (או המקש s) כדי לסמן קטע לחזרה. החזרות מתוזמנות: אחרי יום, 3, 7, 14, 30 ו-60 יום.</p>
        ) : (
          <>
            {due.length > 0 && (
              <div className="mt-2 rounded-2xl bg-accent-soft p-3" data-due-reviews>
                <p className="text-sm font-semibold">לחזרה היום: {due.length}</p>
                <ul className="mt-2 space-y-1.5">
                  {due.slice(0, 6).map((s) => (
                    <li key={s.key} className="flex flex-wrap items-center gap-2 text-sm">
                      <Link href={studyHref(s.key)} className="font-semibold text-accent hover:underline">
                        {s.heRef}
                      </Link>
                      <span className="line-clamp-1 flex-1 font-serif text-muted">{s.excerpt}</span>
                      <button
                        type="button"
                        onClick={() => {
                          markReviewed(s.key);
                          toast("נרשמה חזרה — החזרה הבאה בעוד כמה ימים", "✅");
                        }}
                        className="press rounded-lg border border-line bg-surface px-2.5 py-0.5 text-xs"
                      >
                        ✓ חזרתי
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto text-sm">
              {all.map((s) => (
                <li key={s.key} className="flex items-center gap-2">
                  <Link href={studyHref(s.key)} className="shrink-0 hover:text-accent">
                    {s.heRef}
                  </Link>
                  <span className="line-clamp-1 flex-1 font-serif text-xs text-muted">{s.excerpt}</span>
                  <span className="shrink-0 text-[11px] text-muted" title="החזרה הבאה">
                    <Icon name="repeat" /> {new Date(nextReviewAt(s)).toLocaleDateString("he-IL", { day: "numeric", month: "numeric" })}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <MySuggestions />
      <section className={box} data-notebooks aria-labelledby="nb-h">
        <h2 id="nb-h" className="font-serif text-xl font-bold">
          המחברות שלי
        </h2>
        {notebook.length === 0 ? (
          <p className="mt-2 text-sm text-muted">בתחתית כל פרק יש "המחברת שלי" — סיכום אישי שנשמר בדפדפן.</p>
        ) : (
          <ul className="mt-2 max-h-72 space-y-2 overflow-y-auto">
            {notebook.map(([urlRef, n]) => (
              <li key={urlRef} className="rounded-2xl border border-line p-3">
                <Link href={studyHref(urlRef)} className="text-sm font-semibold hover:text-accent">
                  {heRefFromUrl(urlRef)}
                </Link>
                <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-muted">{n.text}</p>
              </li>
            ))}
          </ul>
        )}
        {repeated.length > 0 && (
          <div className="mt-4" data-repeated>
            <p className="text-sm font-semibold">הפרקים שחזרתם אליהם הכי הרבה</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {repeated.map((r) => (
                <Link key={r.urlRef} href={studyHref(r.urlRef)} className="press rounded-lg border border-line px-3 py-1 text-xs hover:border-accent">
                  {heRefFromUrl(r.urlRef)} <span className="text-muted">×{r.times}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
