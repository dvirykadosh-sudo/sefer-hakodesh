"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AskAnswer, AskSection } from "@/lib/ask";
import { bookUrlTitle } from "@/lib/catalog";
import { searchBooks, studyHref } from "@/lib/refs";
import { filterMenu } from "@/lib/search-utils";
import { applyTheme } from "@/components/ThemeSwitcher";
import { settingsStore } from "@/lib/reader";
import { copyText } from "@/lib/toast";
import { stripHtml } from "@/lib/text-utils";
import { rememberQuestion } from "./AskForm";

/** פעולות שאפשר להפעיל מאותה שורה */
const ACTIONS: { t: string; w: string[]; go: () => void }[] = [
  { t: "מעבר למצב לילה", w: ["לילה", "כהה", "מצב"], go: () => applyTheme("night") },
  { t: "מעבר למצב אור", w: ["אור", "יום", "בהיר", "מצב"], go: () => applyTheme("day") },
  { t: "מעבר למצב קלף", w: ["קלף", "חום", "מצב"], go: () => applyTheme("sepia") },
  { t: "הגדלת אותיות הלימוד", w: ["הגדל", "אותיות גדולות", "גודל"], go: () => settingsStore.set((s) => ({ ...s, scale: Math.min(1.8, s.scale + 0.15) })) },
  { t: "הקטנת אותיות הלימוד", w: ["הקטנ", "הקטן", "גודל"], go: () => settingsStore.set((s) => ({ ...s, scale: Math.max(0.8, s.scale - 0.15) })) },
  { t: "עם ניקוד, או בלי", w: ["ניקוד", "טעמים"], go: () => settingsStore.set((s) => ({ ...s, nikud: s.nikud === "none" ? "full" : "none" })) },
  { t: "הדפסת הדף", w: ["הדפס", "מדפסת"], go: () => window.print() },
  { t: "העתקת הקישור לדף", w: ["קישור", "העתק", "שיתוף"], go: () => void copyText(location.href) },
  { t: "פרק אקראי", w: ["אקראי", "הפתע"], go: () => location.assign("/random") },
];

type Line = { text: string; href?: string; sub?: string };

/** תקציר של כל חלק בתשובה — שורות קצרות עם קישור */
function linesOf(s: AskSection): { title: string; icon: string; lines: Line[] } {
  switch (s.kind) {
    case "ref":
      return { title: s.heRef, icon: "📜", lines: s.segments.slice(0, 2).map((x) => ({ text: stripHtml(x.html).slice(0, 140), href: studyHref(`${s.urlRef}.${x.n}`), sub: x.label })) };
    case "comments":
      return { title: `${s.commentators.join(" ו")} על ${s.heRef}`, icon: "✒️", lines: s.comments.slice(0, 2).map((c) => ({ text: stripHtml(c.html).slice(0, 140), href: studyHref(`${s.urlRef}.${s.segment}`), sub: c.commentator })) };
    case "disputes":
      return { title: s.title, icon: "⚖️", lines: s.items.slice(0, 4).map((d) => ({ text: d.topic, sub: d.heRef, href: `/disputes/${encodeURIComponent(d.id)}` })) };
    case "commentator":
      return { title: s.he, icon: "🕰️", lines: [{ text: s.bio?.slice(0, 160) ?? s.era, sub: s.years ?? undefined, href: s.href ?? undefined }] };
    case "topic":
      return { title: s.topic.titleHe, icon: "🏷️", lines: [{ text: s.topic.description?.slice(0, 160) ?? "" }, ...s.topic.sources.slice(0, 3).map((x) => ({ text: x.title ?? x.ref, sub: x.ref, href: x.studyRef ? studyHref(x.studyRef) : undefined }))] };
    case "search":
      return { title: `חיפוש: ${s.query} (${s.total})`, icon: "🔎", lines: s.hits.slice(0, 4).map((h) => ({ text: stripHtml(h.snippet).slice(0, 120), sub: h.heRef, href: h.studyRef ? studyHref(h.studyRef) : h.sefariaUrl })) };
    case "sources":
      return { title: s.title, icon: "📚", lines: s.items.slice(0, 5).map((x) => ({ text: x.label, sub: x.heRef, href: studyHref(x.ref) })) };
    case "word":
      return { title: s.word, icon: "📖", lines: s.entries.slice(0, 2).map((e) => ({ text: stripHtml(e.definitions[0] ?? "").slice(0, 160), sub: e.headword })) };
    case "daily":
      return { title: s.label, icon: "📅", lines: [{ text: s.display, href: s.studyRef ? studyHref(s.studyRef) : undefined }] };
    case "know":
      return { title: s.know.t, icon: "📖", lines: [{ text: s.know.x, sub: s.know.sources[0]?.he, href: s.know.sources[0]?.href ?? s.know.page[0] }] };
    case "fact":
      return { title: s.title, icon: "💡", lines: s.rows.slice(0, 4).map((r) => ({ text: r.value, sub: r.label, href: s.href })) };
  }
}

/** Ctrl/⌘+K מכל דף: חלון צף עם תשובה מקוצרת — בלי לעזוב את הדף */
export default function QuickAsk({ open, onClose, pages }: { open: boolean; onClose: () => void; pages: { href: string; label: string }[] }) {
  const [q, setQ] = useState("");
  const [state, setState] = useState<{ status: "idle" | "loading" | "done" | "error"; ans?: AskAnswer; error?: string }>({ status: "idle" });
  const input = useRef<HTMLInputElement>(null);
  const ctl = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    input.current?.select();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);
  if (!open) return null;

  const ask = async () => {
    const v = q.trim();
    if (!v) return;
    ctl.current?.abort();
    ctl.current = new AbortController();
    setState({ status: "loading" });
    try {
      const r = await fetch(`/api/ask?q=${encodeURIComponent(v)}`, { signal: ctl.current.signal });
      const j = (await r.json()) as AskAnswer & { error?: string };
      if (!r.ok) throw new Error(j.error ?? "לא הצלחנו לענות כרגע");
      rememberQuestion(v);
      setState({ status: "done", ans: j });
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setState({ status: "error", error: navigator.onLine ? (e as Error).message : "אין חיבור לאינטרנט" });
    }
  };
  // תוך כדי הקלדה: מעבר ישיר לדפי האתר ולספרים
  const go = q.trim().length > 1 ? [...filterMenu(pages, q).slice(0, 6).map((p) => ({ href: p.href, label: p.label, kind: "דף" })), ...searchBooks(q, 4).map((b) => ({ href: `/book/${bookUrlTitle(b)}`, label: b.he, kind: "ספר" }))] : [];
  const acts = q.trim().length > 1 ? ACTIONS.filter((a) => a.w.some((w) => w.includes(q.trim()) || q.trim().includes(w))).slice(0, 3) : [];
  const full = `/ask?q=${encodeURIComponent(q.trim())}`;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/40 p-3 pt-[10vh] backdrop-blur-sm" onClick={onClose} data-quick-ask>
      <div role="dialog" aria-modal aria-label="שאל — חלון מהיר" className="animate-pop w-full max-w-2xl overflow-hidden rounded-3xl border border-gold bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <form
          className="flex items-center gap-2 border-b border-line p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void ask();
          }}
        >
          <Icon name="search" className="text-xl" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="שאלו משהו: רש״י על בראשית א, הדף היומי, תפילין…"
            className="min-w-0 flex-1 bg-transparent text-lg outline-none"
            aria-label="שאלה מהירה"
            data-quick-ask-input
          />
          <button type="submit" className="press rounded-lg bg-accent px-4 py-1.5 text-sm font-bold text-bg">
            שאל
          </button>
          <kbd className="hidden text-[11px] text-muted sm:inline">Esc</kbd>
        </form>
        <div className="max-h-[60vh] overflow-y-auto p-3" aria-live="polite">
          {state.status !== "loading" && acts.length > 0 && <ul className="mb-2 flex flex-wrap gap-2" aria-label="פעולות" data-quick-acts>{acts.map((a) => <li key={a.t}><button type="button" className="press min-h-11 rounded-lg border border-line px-4 hover:border-accent" onClick={() => { a.go(); onClose(); }}>{a.t}</button></li>)}</ul>}
          {state.status !== "loading" && go.length > 0 && <ul className="mb-3" aria-label="מעבר ישיר" data-quick-go>{go.map((g) => <li key={g.href}><Link href={g.href} onClick={onClose} className="flex min-h-12 items-center justify-between rounded-lg px-3 text-lg hover:bg-surface-2 focus:bg-surface-2"><span>{g.label}</span><span className="text-sm text-muted">{g.kind}</span></Link></li>)}</ul>}
          {state.status === "idle" && <p className="p-4 text-center text-sm text-muted">Enter לשאלה · התשובה המלאה בעמוד ״שאל״</p>}
          {state.status === "loading" && <div className="shimmer h-24 rounded-2xl" />}
          {state.status === "error" && (
            <p role="alert" className="rounded-2xl bg-accent-soft p-3 text-sm">
              <Icon name="sad" /> {state.error}{" "}
              <button type="button" onClick={ask} className="font-semibold underline">
                נסו שוב
              </button>
            </p>
          )}
          {state.status === "done" && state.ans && (
            <div className="space-y-3" data-quick-ask-answer>
              {state.ans.brief && <p className="rounded-2xl bg-accent-soft px-3 py-2 text-sm font-semibold">{state.ans.brief}</p>}
              {!state.ans.sections.length && <p className="text-sm text-muted">לא נמצאה תשובה. {state.ans.suggestions[0] && `אולי: ${state.ans.suggestions[0]}`}</p>}
              {state.ans.sections.slice(0, 4).map((s, i) => {
                const b = linesOf(s);
                return (
                  <section key={i} className="rounded-2xl border border-line p-3" data-quick-ask-section={s.kind}>
                    <h3 className="mb-1 font-serif font-bold">
                      <Icon name={b.icon} /> {b.title}
                    </h3>
                    <ul className="space-y-1 text-sm">
                      {b.lines.filter((l) => l.text).map((l, k) => (
                        <li key={k}>
                          {l.href ? (
                            <Link href={l.href} onClick={onClose} className="block rounded-lg px-1 hover:bg-surface-2">
                              {l.sub && <b className="text-xs text-accent">{l.sub} · </b>}
                              {l.text}
                            </Link>
                          ) : (
                            <span>
                              {l.sub && <b className="text-xs text-accent">{l.sub} · </b>}
                              {l.text}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
              <Link href={full} onClick={onClose} className="block text-center text-sm font-semibold text-accent hover:underline" data-quick-ask-full>
                לתשובה המלאה ({state.ans.sections.length} חלקים) ←
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
