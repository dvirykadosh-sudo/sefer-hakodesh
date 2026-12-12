"use client";

import { settingsStore } from "@/lib/reader";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseHebrewRef, searchBooks, studyHref, makeUrlRef, sectionLabelHe } from "@/lib/refs";
import { CORPUS_LABELS, bookSections, firstSection } from "@/lib/catalog";
import { createLocalStore } from "@/lib/local-store";
import { suggestBooks } from "@/lib/lashon";

/** הקפיצות האחרונות (מראה מקום שנפתח מהתיבה) */
const jumpHistoryStore = createLocalStore<{ urlRef: string; heRef: string }[]>("sefer:jump-history", [], (raw) => (Array.isArray(raw) ? (raw as { urlRef: string; heRef: string }[]) : []));
const remember = (urlRef: string, heRef: string) => jumpHistoryStore.set((l) => [{ urlRef, heRef }, ...l.filter((x) => x.urlRef !== urlRef)].slice(0, 6));

const EXAMPLES = ["ברכות ב עמוד א", "שמות כ", "פרקי אבות א", "בבא מציעא ב", "תהילים כג", "ירושלמי ברכות א"];

export default function RefJumpBar({ compact = false, autoFocus = false }: { compact?: boolean; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const history = jumpHistoryStore.use();

  const preview = useMemo(() => (q.trim() ? parseHebrewRef(q) : null), [q]);
  const suggestions = useMemo(() => (q.trim() && !preview ? searchBooks(q, 6) : []), [q, preview]);
  // שם ספר מלא בלי מספר ("בראשית", "ברכות") → השלמה עם מספרי הפרקים/הדפים
  const chapterBook = useMemo(() => {
    const t = q.trim().replace(/["״׳']/g, "");
    if (!t) return null;
    const b = searchBooks(t, 4).find((x) => x.he.replace(/["״׳']/g, "") === t || x.he.replace(/["״׳']/g, "") === t.replace(/^(ספר|מסכת)\s+/, ""));
    return b ?? null;
  }, [q, preview]);
  const chapterList = useMemo(() => (chapterBook ? bookSections(chapterBook) : []), [chapterBook]);

  async function go(input: string) {
    const text = input.trim();
    if (!text) return;
    setError(null);
    const local = parseHebrewRef(text);
    if (local) {
      remember(local.urlRef, local.heRef);
      router.push(studyHref(local.urlRef));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/resolve?q=${encodeURIComponent(text)}`);
      const data = (await res.json()) as { urlRef?: string; error?: string };
      if (data.urlRef) {
        remember(data.urlRef, text);
        router.push(studyHref(data.urlRef));
      }
      else setError(data.error ?? "לא נמצא מראה מקום מתאים");
    } catch {
      setError("אין חיבור לשרת. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className={`flex items-center gap-2 border-2 border-line bg-surface transition-all focus-within:border-accent focus-within:shadow-[0_0_0_6px_var(--accent-soft)] ${compact ? "rounded-xl p-1" : "rounded-3xl p-2 shadow-lg"}`}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="ms-2 h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={q}
          autoFocus={autoFocus && settingsStore.get().autoFocus !== false}
          onChange={(e) => {
            setQ(e.target.value);
            setError(null);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="קפיצה למראה מקום: ״ברכות ב עמוד א״, ״שמות כ״, ״פרקי אבות א״"
          aria-label="קפיצה למראה מקום"
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted/70 ${compact ? "py-1.5 text-sm" : "py-2.5 text-lg"}`}
        />
        <button
          type="submit"
          disabled={busy || !q.trim()}
          className={`press shrink-0 bg-gradient-to-l from-bavli to-yerushalmi font-bold text-white shadow transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 ${compact ? "rounded-lg px-3 py-1.5 text-sm" : "rounded-2xl px-6 py-2.5"}`}
        >
          {busy ? "🔎…" : compact ? "פתח" : "פתח ✨"}
        </button>
      </form>

      {open && !q.trim() && history.length > 0 && (
        <div className="animate-pop absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-line bg-surface shadow-xl" data-jump-history>
          <p className="px-4 pt-2 text-xs font-semibold text-muted">🕘 קפיצות אחרונות</p>
          {history.map((h) => (
            <button key={h.urlRef} onMouseDown={(e) => e.preventDefault()} onClick={() => router.push(studyHref(h.urlRef))} className="flex w-full items-center px-4 py-2 text-start font-serif hover:bg-surface-2">
              {h.heRef}
            </button>
          ))}
        </div>
      )}
      {open && (preview || suggestions.length > 0) && (
        <div className="animate-pop absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
          {chapterBook && chapterList.length > 1 && (
            <div className="border-b border-line px-3 py-2" data-jump-chapters>
              <p className="mb-1 text-xs font-semibold text-muted">
                {chapterBook.corpus === "BAVLI" ? "בחרו דף" : "בחרו פרק"} ב{chapterBook.he}:
              </p>
              <div className="scrollbar-thin flex max-h-32 flex-wrap gap-1 overflow-y-auto">
                {chapterList.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      const urlRef = makeUrlRef(chapterBook, sec);
                      remember(urlRef, `${chapterBook.he} ${sectionLabelHe(chapterBook, sec)}`);
                      router.push(studyHref(urlRef));
                    }}
                    className="press min-w-9 rounded-lg border border-line px-1.5 py-0.5 font-serif text-sm hover:border-accent hover:bg-accent-soft"
                  >
                    {sectionLabelHe(chapterBook, sec)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {preview && (
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => router.push(studyHref(preview.urlRef))}
              className="flex w-full items-center justify-between px-4 py-3 text-start hover:bg-surface-2"
            >
              <span className="font-serif text-lg">{preview.heRef}</span>
              <span className="text-xs text-muted">
                {CORPUS_LABELS[preview.book.corpus]} · {preview.rangeEnd ? "פותח בתחילת הטווח" : "Enter לפתיחה"}
              </span>
            </button>
          )}
          {suggestions.map((b) => (
            <button
              key={b.en}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => router.push(studyHref(makeUrlRef(b, firstSection(b))))}
              className="flex w-full items-center justify-between px-4 py-2.5 text-start hover:bg-surface-2"
            >
              <span className="font-serif">{b.he}</span>
              <span className="text-xs text-muted">
                {CORPUS_LABELS[b.corpus]} · {b.group}
              </span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-2 text-sm text-pos-b">
          {error}{" "}
          <Link href={`/search?q=${encodeURIComponent(q.trim())}`} className="font-semibold text-accent underline">
            🔎 לחפש ״{q.trim().slice(0, 30)}״ בכל הספרייה
          </Link>
          {(() => {
            const first = q.trim().split(/\s+/)[0] ?? "";
            const rest = q.trim().split(/\s+/).slice(1).join(" ");
            const alt = suggestBooks(first, 3);
            return alt.length ? (
              <span className="mt-1 block" data-jump-suggest>
                אולי התכוונתם ל:{" "}
                {alt.map((b, i) => (
                  <span key={b.en}>
                    {i > 0 && " · "}
                    <button type="button" onClick={() => (setQ(`${b.he} ${rest}`.trim()), go(`${b.he} ${rest}`.trim() || b.he))} className="font-semibold text-accent underline">
                      {b.he}
                      {rest && ` ${rest}`}
                    </button>
                  </span>
                ))}
              </span>
            ) : null;
          })()}
        </p>
      )}

      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">לדוגמה:</span>
          {EXAMPLES.map((ex, i) => (
            <button
              key={ex}
              onClick={() => go(ex)}
              className="animate-pop press rounded-full border border-line bg-surface/90 px-3 py-1 text-muted transition hover:-translate-y-0.5 hover:border-accent hover:text-accent hover:shadow"
              style={{ ["--i" as string]: i + 6 }}
            >
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
