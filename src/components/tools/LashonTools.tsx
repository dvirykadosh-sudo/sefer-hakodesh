"use client";

import HebDate from "@/components/kit/HebDate";
import { studyHref } from "@/lib/refs";
import { useMemo, useState } from "react";
import { albam, atbash, gematria, GEMATRIA_LABELS, hebrewDateParts, omerDay, omerSefira, omerText, textCounts, transliterate, type GematriaMethod } from "@/lib/lashon";
import { copyText } from "@/lib/toast";
import ShabbatTimes from "./ShabbatTimes";

const card = "break-inside-avoid rounded-2xl border border-line bg-surface p-5";
const input = "w-full rounded-2xl border border-line bg-bg px-4 py-3 font-serif text-lg outline-none transition focus:border-accent";

function Result({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-accent-soft/50 px-3 py-2">
      <span className="text-sm text-muted">{label}</span>
      <span className="flex items-center gap-2">
        <b className="font-serif text-xl" dir="auto">
          {value}
        </b>
        <button type="button" onClick={() => copyText(String(value), `${label} הועתק`)} className="press rounded-lg px-2 text-xs text-muted hover:text-accent" aria-label={`העתקת ${label}`}>
          ⧉
        </button>
      </span>
    </div>
  );
}

function toInputDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function LashonTools({ initialText = "" }: { initialText?: string }) {
  const [text, setText] = useState(initialText || "ספר הקודש");
  const [date, setDate] = useState(() => toInputDate(new Date()));

  const g = useMemo(() => (Object.keys(GEMATRIA_LABELS) as GematriaMethod[]).map((m) => [GEMATRIA_LABELS[m], gematria(text, m)] as const), [text]);
  const counts = useMemo(() => textCounts(text), [text]);
  const d = useMemo(() => {
    const [y, m, day] = date.split("-").map(Number);
    return y && m && day ? new Date(y, m - 1, day) : null;
  }, [date]);
  const heb = d ? hebrewDateParts(d) : null;
  const omer = d ? omerDay(d) : null;

  return (
    <div className="mt-8 gap-5 space-y-5 lg:columns-2">
      <section className={card} aria-labelledby="t-text">
        <h2 id="t-text" className="font-serif text-2xl font-bold">
          גימטריה, אתב״ש ותעתיק
        </h2>
        <label htmlFor="lashon-input" className="mt-3 block text-sm text-muted">
          מילה, פסוק או שם (אפשר עם ניקוד)
        </label>
        <textarea id="lashon-input" value={text} onChange={(e) => setText(e.target.value.slice(0, 2000))} rows={3} className={`${input} mt-1 resize-y`} dir="rtl" />
        <div className="mt-3 grid gap-2" aria-live="polite">
          {g.map(([label, v]) => (
            <Result key={label} label={label} value={v} />
          ))}
          <Result label="אתב״ש" value={atbash(text) || "—"} />
          <Result label="אלב״ם" value={albam(text) || "—"} />
          <Result label="תעתיק לטיני (משוער)" value={transliterate(text) || "—"} />
          <p className="text-xs text-muted">
            {counts.words} מילים · {counts.letters} אותיות עבריות · {counts.chars} תווים. סופיות נספרות כרגילות (ך=20).
          </p>
        </div>
      </section>

      <section className={card} aria-labelledby="t-date">
        <h2 id="t-date" className="font-serif text-2xl font-bold">
          תאריך עברי וספירת העומר
        </h2>
        <label htmlFor="lashon-date" className="mt-3 block text-sm text-muted">
          תאריך לועזי
        </label>
        <div className="mt-1 flex gap-2">
          <input id="lashon-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} /><HebDate value={date} onChange={setDate} />
          <button type="button" onClick={() => setDate(toInputDate(new Date()))} className="press shrink-0 rounded-2xl border border-line px-4 text-sm hover:border-accent">
            היום
          </button>
        </div>
        <div className="mt-3 grid gap-2" aria-live="polite">
          <Result label="תאריך עברי (היום שמתחיל בבוקר)" value={heb?.text ?? "—"} />
          {d && (
            <Result
              label="ובערב שלפניו"
              value={hebrewDateParts(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))?.text ?? "—"}
            />
          )}
          {omer ? (
            <div className="rounded-2xl border border-accent/60 bg-accent-soft p-3">
              <p className="text-sm text-muted">ספירת העומר — נספרת בערב שלפני (כאן: היום {omer})</p>
              <p className="mt-1 font-serif text-xl font-bold">{omerText(omer)}</p>
              <p className="text-sm text-muted">{omerSefira(omer)}</p>
            </div>
          ) : (
            <p className="text-sm text-muted">התאריך אינו בימי ספירת העומר (ט״ז בניסן – ה׳ בסיון).</p>
          )}
          <p className="text-xs text-muted">החישוב לפי הלוח העברי של הדפדפן; היום העברי מתחלף בשקיעה, ולכן בערב כדאי לבדוק את התאריך של מחר.</p>
        </div>
      </section>
      <TorahWord />
      <ShabbatTimes />
    </div>
  );
}

type Torah = { first: { ref: string; he: string } | null; last: { ref: string; he: string } | null };

/** איפה מילה מופיעה בפעם הראשונה ובפעם האחרונה בתורה */
function TorahWord() {
  const [q, setQ] = useState("");
  const [root, setRoot] = useState(false);
  const [r, setR] = useState<Torah | "none" | null>(null);
  const find = async (e: React.FormEvent) => {
    e.preventDefault();
    const d = (await fetch(`/api/lashon?q=${encodeURIComponent(q.trim())}${root ? "&root=1" : ""}`).then((x) => (x.ok ? x.json() : null)).catch(() => null)) as Torah | null;
    setR(d?.first ? d : "none");
  };
  return (
    <section className={card} aria-labelledby="t-word" data-torah-word>
      <h2 id="t-word" className="font-serif text-2xl font-bold">מילה ראשונה ואחרונה בתורה</h2>
      <form onSubmit={find} className="mt-3 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value.slice(0, 30))} aria-label="מילה לחיפוש בתורה" placeholder="אור" className={input} />
        <button type="submit" disabled={q.trim().length < 2} className="press shrink-0 rounded-lg bg-accent px-4 font-semibold text-bg disabled:opacity-40">חיפוש</button>
      </form>
      <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={root} onChange={(e) => setRoot(e.target.checked)} /> גם עם אותיות שימוש ובהטיות</label>
      <div className="mt-3 grid gap-2" aria-live="polite">
        {r === "none" && <p className="text-sm text-muted">המילה לא נמצאה בתורה בצורה הזאת.</p>}
        {r && r !== "none" && ([["לראשונה", r.first], ["לאחרונה", r.last]] as const).map(([l, x]) => x && <p key={l} className="rounded-lg border border-line p-3">{l}: <a href={studyHref(x.ref)} className="font-serif font-bold text-accent hover:underline">{x.he}</a></p>)}
      </div>
    </section>
  );
}

