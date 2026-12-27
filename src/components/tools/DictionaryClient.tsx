"use client";

import { settingsStore } from "@/lib/reader";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { noteWord } from "@/lib/my-words";
import { GLOSS_KIND_LABELS, GLOSSARY, searchGlossary, type GlossKind } from "@/data/glossary";
import { itemOfDay } from "@/lib/extras";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import type { WordEntry } from "@/lib/sefaria";
import { posHe } from "@/lib/grammar";
import WordExtras from "@/components/study/WordExtras";
import { speakSequence, ttsSupported } from "@/lib/browser-tools";

/** מילים שחיפשתי — היסטוריה מקומית */
export const wordHistoryStore = createLocalStore<string[]>("sefer:word-history", [], (raw) => (Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string").slice(0, 40) : []));

const wordOfDay = () => itemOfDay(GLOSSARY.filter((g) => g.kind !== "abbr"));

const KINDS: (GlossKind | null)[] = [null, "abbr", "term", "aramaic"];

function Flashcards({ kind }: { kind: GlossKind | null }) {
  const pool = useMemo(() => (kind ? GLOSSARY.filter((g) => g.kind === kind) : GLOSSARY), [kind]);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [score, setScore] = useState({ knew: 0, total: 0 });
  const card = pool[i % pool.length];
  const next = (knew: boolean) => {
    setScore((s) => ({ knew: s.knew + (knew ? 1 : 0), total: s.total + 1 }));
    setShown(false);
    setI(Math.floor(Math.random() * pool.length));
  };
  if (!card) return null;
  return (
    <section className="rounded-3xl border border-accent/50 bg-surface p-5" aria-labelledby="fc-h">
      <div className="flex items-center justify-between">
        <h2 id="fc-h" className="font-serif text-2xl font-bold">
          כרטיסיות לחזרה
        </h2>
        <span className="text-sm text-muted" aria-live="polite">
          ידעתי {score.knew} מתוך {score.total}
        </span>
      </div>
      <p className="mt-4 text-center font-serif text-4xl font-bold">{card.term}</p>
      <p className="text-center text-xs text-muted">{GLOSS_KIND_LABELS[card.kind]}</p>
      {shown ? (
        <>
          <p className="animate-pop mt-3 text-center text-lg">{card.meaning}</p>
          <div className="mt-4 flex justify-center gap-2">
            <button type="button" onClick={() => next(true)} className="press rounded-lg bg-accent px-5 py-2 font-bold text-bg">
              ידעתי ✓
            </button>
            <button type="button" onClick={() => next(false)} className="press rounded-lg border border-line px-5 py-2">
              עוד לא
            </button>
          </div>
        </>
      ) : (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={() => setShown(true)} className="press rounded-lg border border-accent px-6 py-2 font-bold">
            הצג פירוש
          </button>
        </div>
      )}
    </section>
  );
}

export default function DictionaryClient({ initialQ = "" }: { initialQ?: string }) {
  const [q, setQ] = useState(initialQ);
  const [kind, setKind] = useState<GlossKind | null>(null);
  const [entries, setEntries] = useState<WordEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [looked, setLooked] = useState("");
  const tts = useClientValue(ttsSupported, false);
  const history = wordHistoryStore.use();
  const reqId = useRef(0);
  const word = useClientValue(wordOfDay, null);
  const local = useMemo(() => searchGlossary(q, kind ?? undefined), [q, kind]);

  const lookup = async (w: string) => {
    const word = w.trim();
    if (!word || word.length > 40 || !/[א-ת]/.test(word)) return;
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    wordHistoryStore.set((h) => [word, ...h.filter((x) => x !== word)].slice(0, 40));
    setLooked(word.split(/\s+/)[0]);
    try {
      const res = await fetch(`/api/word?w=${encodeURIComponent(word.split(/\s+/)[0])}`);
      const data = (await res.json()) as { entries?: WordEntry[]; error?: string };
      if (id !== reqId.current) return;
      if (!res.ok) throw new Error(data.error ?? "המילון לא נטען");
      setEntries(data.entries ?? []);
      noteWord(word.split(/\s+/)[0], (data.entries ?? []).flatMap((e) => e.definitions));
    } catch (e) {
      if (id === reqId.current) {
        setError((e as Error).message);
        setEntries(null);
      }
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQ) void lookup(initialQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            void lookup(q);
            const u = new URL(location.href);
            u.searchParams.set("q", q.trim());
            window.history.replaceState(null, "", u);
          }}
          className="flex gap-2"
        >
          <label htmlFor="dict-q" className="sr-only">
            מילה לחיפוש
          </label>
          <input
            id="dict-q"
            value={q}
            onChange={(e) => setQ(e.target.value.slice(0, 40))}
            placeholder="מילה, ראשי תיבות או מונח: ק״ו, איבעיא להו, מאימתי…"
            className="min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 py-3 font-serif text-lg outline-none transition focus:border-accent"
            autoFocus={settingsStore.get().autoFocus !== false}
          />
          <button type="submit" className="press rounded-2xl bg-accent px-6 font-bold text-bg shadow">
            חיפוש
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="סינון לפי סוג">
          {KINDS.map((k) => (
            <button
              key={k ?? "all"}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`press rounded-lg border px-3 py-1 text-xs ${kind === k ? "border-accent bg-accent-soft font-bold" : "border-line"}`}
            >
              {k ? GLOSS_KIND_LABELS[k] : "הכול"} ({k ? GLOSSARY.filter((g) => g.kind === k).length : GLOSSARY.length})
            </button>
          ))}
        </div>

        <section aria-labelledby="dict-local" className="mt-5">
          <h2 id="dict-local" className="font-serif text-xl font-bold">
            במילון המובנה <span className="text-sm font-normal text-muted">({local.length})</span>
          </h2>
          {local.length ? (
            <dl className="mt-2 grid gap-2 sm:grid-cols-2">
              {local.slice(0, q ? 40 : 24).map((g) => (
                <div key={g.kind + g.term} className="rounded-2xl border border-line bg-surface px-4 py-2.5">
                  <dt className="flex items-baseline justify-between gap-2">
                    <b className="font-serif text-lg">{g.term}</b>
                    <span className="text-[11px] text-muted">{GLOSS_KIND_LABELS[g.kind]}</span>
                  </dt>
                  <dd className="text-sm leading-relaxed">{g.meaning}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 text-sm text-muted">אין במילון המובנה. נסו את המילונים של Sefaria למטה.</p>
          )}
          <nav aria-label="עוד מילונים" className="mt-3 flex flex-wrap gap-x-6">{([["/dictionary/abbr", "אלף ראשי תיבות"], ["/words/mine", "המילון שלי"], ["/dictionary/synonyms", "מילים קרובות"], ["/dictionary/sky", "חודשים, כוכבים ורוחות"], ["/dictionary/greek", "יוונית ולטינית במשנה"], ["/targum", "ארמית עם אונקלוס"]] as const).map(([h, t]) => <Link key={h} href={h} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</nav>
        </section>

        <section aria-labelledby="dict-sefaria" className="mt-6" aria-busy={loading}>
          <h2 id="dict-sefaria" className="font-serif text-xl font-bold">
            במילוני Sefaria (ג׳סטרו, קליין, BDB)
          </h2>
          {looked && (
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm" data-word-tools>
              {tts && (
                <button
                  type="button"
                  onClick={() => speakSequence([{ id: 0, text: looked }], 0.75, () => {}, { voice: settingsStore.get().ttsVoice })}
                  className="press rounded-lg border border-line px-3 py-1 hover:border-accent"
                  data-pronounce
                >
                  הגייה של "{looked}"
                </button>
              )}
              <Link href={`/search?q=${encodeURIComponent(looked)}&corpus=TANAKH&exact=1`} className="press rounded-lg border border-line px-3 py-1 hover:border-accent" data-concordance>
                הופעות בתנ״ך (קונקורדנציה)
              </Link>
              <Link href={`/search?q=${encodeURIComponent(looked)}`} className="press rounded-lg border border-line px-3 py-1 hover:border-accent">
                בכל הספרייה
              </Link>
              <Link href={`/ask?q=${encodeURIComponent(`כמה פעמים מופיעה המילה ${looked} בתנ״ך`)}`} className="press rounded-lg border border-line px-3 py-1 hover:border-accent" data-word-count>
                # כמה פעמים?
              </Link>
            </p>
          )}
          {loading && <p className="mt-2 text-sm text-muted">טוען…</p>}
          {error && (
            <p role="alert" className="mt-2 rounded-2xl border border-red-400/60 p-3 text-sm">
              {error}.{" "}
              <button type="button" onClick={() => lookup(q)} className="font-bold underline">
                נסו שוב
              </button>
            </p>
          )}
          {entries && !entries.length && !loading && <p className="mt-2 text-sm text-muted">לא נמצא ערך במילונים של Sefaria. נסו את המילה בלי אותיות שימוש.</p>}
          {entries && !loading && looked && <div className="mt-2"><WordExtras word={looked} entries={entries} onWord={(w) => { setQ(w); void lookup(w); }} /></div>}
          {entries && entries.length > 0 && (
            <ul className="mt-2 space-y-2" aria-live="polite">
              {entries.map((e, i) => (
                <li key={i} className="rounded-2xl border border-line bg-surface px-4 py-3">
                  <p className="flex flex-wrap items-baseline gap-2">
                    <b className="font-serif text-xl">{e.headword}</b>
                    <span className="text-xs text-muted">{e.lexicon}</span>
                    {e.morphology && <span className="text-xs text-muted" data-pos>· {posHe(e.morphology) ?? e.morphology}</span>}
                  </p>
                  <ol className="mt-1 list-decimal space-y-0.5 ps-5 text-sm" dir="auto">
                    {e.definitions.slice(0, 6).map((d, j) => (
                      <li key={j} dangerouslySetInnerHTML={{ __html: d }} />
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          )}
          {!entries && !loading && !error && <p className="mt-2 text-sm text-muted">הקלידו מילה ולחצו על כפתור החיפוש.</p>}
        </section>
      </div>

      <aside className="space-y-5">
        {word && (
          <section className="rounded-3xl border border-accent bg-accent-soft/60 p-5" aria-labelledby="wod-h">
            <h2 id="wod-h" className="text-sm font-bold text-muted">
              מילת היום
            </h2>
            <p className="mt-1 font-serif text-3xl font-bold">{word.term}</p>
            <p className="mt-1 text-sm">{word.meaning}</p>
          </section>
        )}
        <section className="rounded-3xl border border-line bg-surface p-5" aria-labelledby="wh-h">
          <div className="flex items-center justify-between">
            <h2 id="wh-h" className="font-bold">
              מילים שחיפשתי
            </h2>
            {history.length > 0 && (
              <button type="button" onClick={() => wordHistoryStore.set([])} className="text-xs text-muted underline">
                ניקוי
              </button>
            )}
          </div>
          {history.length ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {history.map((h) => (
                <li key={h}>
                  <button
                    type="button"
                    onClick={() => {
                      setQ(h);
                      void lookup(h);
                    }}
                    className="press rounded-lg border border-line px-3 py-0.5 font-serif hover:border-accent"
                  >
                    {h}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">עדיין לא חיפשתם מילים.</p>
          )}
        </section>
        <Flashcards kind={kind} />
        <p className="text-xs text-muted">
          לגימטריה ולתעתיק — <Link href="/tools" className="underline">כלי הלשון</Link>.
        </p>
      </aside>
    </div>
  );
}
