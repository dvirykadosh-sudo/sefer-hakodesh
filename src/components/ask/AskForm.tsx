"use client";

import Icon from "@/components/ui/Icon";
import { settingsStore } from "@/lib/reader";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { parseHebrewRef, searchBooks, studyHref } from "@/lib/refs";
import { VoiceWave } from "./AskPlus";
import { knownCommentators } from "@/lib/commentators";
import HebrewKeyboard, { applyVirtualKey } from "@/components/ui/HebrewKeyboard";

type Recognition = { lang: string; interimResults: boolean; maxAlternatives: number; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
function speechRecognition(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const COMMENTATOR_NAMES = knownCommentators().map((c) => c.he);

/** השלמה אוטומטית: המילה האחרונה בשאלה → שמות ספרים ומפרשים שמתחילים בה */
export function askCompletions(q: string, limit = 8): string[] {
  const m = /^(.*?)(\S+)$/.exec(q);
  if (!m || m[2].length < 2) return [];
  const [, head, last] = m;
  const strip = (x: string) => x.replace(/["״']/g, "");
  const c = COMMENTATOR_NAMES.filter((n) => strip(n).startsWith(strip(last)));
  const b = searchBooks(last, limit).map((x) => x.he);
  return [...new Set([...c, ...b])].slice(0, limit).map((n) => `${head}${n}`);
}

/** היסטוריית השאלות — בדפדפן בלבד */
export const askHistoryStore = createLocalStore<string[]>("sefer:ask-history", [], (raw) => (Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string").slice(0, 30) : []));

/** מתי נשאלה כל שאלה וכמה פעמים (מקומי בלבד) */
export const askMetaStore = createLocalStore<Record<string, { n: number; at: number }>>("sefer:ask-meta", {}, (raw) =>
  raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, { n: number; at: number }>) : {},
);

export function rememberQuestion(q: string): void {
  const v = q.trim();
  if (!v) return;
  askHistoryStore.set((h) => [v, ...h.filter((x) => x !== v)].slice(0, 30));
  askMetaStore.set((m) => {
    const next = { ...m, [v]: { n: (m[v]?.n ?? 0) + 1, at: Date.now() } };
    // שומרים רק את 60 האחרונות
    const keys = Object.keys(next).sort((a, b) => next[b].at - next[a].at);
    for (const k of keys.slice(60)) delete next[k];
    return next;
  });
}

/** השאלות שחזרתם אליהן הכי הרבה (לפחות פעמיים) */
export function popularQuestions(meta: Record<string, { n: number; at: number }>, limit = 5): { q: string; n: number }[] {
  return Object.entries(meta)
    .filter(([, v]) => v.n >= 2)
    .sort((a, b) => b[1].n - a[1].n || b[1].at - a[1].at)
    .slice(0, limit)
    .map(([q, v]) => ({ q, n: v.n }));
}

const SUGGEST = [
  "מה אומר רש״י על בראשית א א",
  "מה דעת התוספות בברכות ב עמוד א",
  "רמב״ן ורש״י",
  "הדף היומי",
  "פרשת השבוע",
  "רמב״ם יומי",
  "מי היה רבי עקיבא",
  "תפילין",
  "קריאת שמע של ערבית",
  "בית שמאי ובית הלל",
  "הפתע אותי",
  "גימטריה של שלום",
  "מה התאריך העברי",
  "ספירת העומר",
  "זמני שבת",
  "כמה דפים יש בברכות",
  "מה זה ק״ו",
  "איבעיא להו",
];

const KIND = { book: ["book", "ספר"], person: ["people", "מפרש"], place: ["target", "מראה מקום"], history: ["history", "שאלתם"], suggest: ["bulb", "הצעה"] } as const;

export default function AskForm({ initial = "", autoFocus = false, compact = false, onDone, slashFocus = false, jump = false }: { jump?: boolean; initial?: string; autoFocus?: boolean; compact?: boolean; onDone?: () => void; slashFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const history = askHistoryStore.use();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [kbd, setKbd] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOk, setVoiceOk] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState<string | null>(null);
  const recRef = useRef<Recognition | null>(null);
  useEffect(() => setVoiceOk(!!speechRecognition()), []);
  useEffect(() => () => recRef.current?.stop(), []);
  const listen = () => {
    if (listening) return recRef.current?.stop();
    const R = speechRecognition();
    if (!R) return;
    const rec = new R();
    rec.lang = "he-IL";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const said = e.results[0]?.[0]?.transcript?.trim();
      if (said) {
        setQ(said);
        rememberQuestion(said);
        onDone?.();
        router.push(`/ask?q=${encodeURIComponent(said)}`);
      }
    };
    rec.onerror = (e) => setVoiceMsg(e.error === "not-allowed" ? "אין הרשאה למיקרופון — אפשר לאשר בהגדרות הדפדפן" : e.error === "no-speech" ? "לא שמענו כלום — נסו שוב" : "זיהוי הדיבור לא זמין כרגע");
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setVoiceMsg(null);
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  // "/" ממקד את תיבת השאלה (בדף שאל)
  useEffect(() => {
    if (!slashFocus) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && !(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable))) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [slashFocus]);

  // השלמה: תפריט מעוצב (במקום datalist) — השלמות שמות, היסטוריה והצעות, עם ניווט במקלדת
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(-1);
  const options = useMemo(() => {
    const t = q.trim();
    const has = (x: string) => !t || x.replace(/["״]/g, "").includes(t.replace(/["״]/g, ""));
    const seen = new Set<string>();
    const out: { text: string; kind: "book" | "person" | "place" | "history" | "suggest" }[] = [];
    const add = (text: string, kind: (typeof out)[number]["kind"]) => {
      if (seen.has(text) || text === t) return;
      seen.add(text);
      out.push({ text, kind });
    };
    const ref = t.length > 2 ? parseHebrewRef(t) : null;
    if (ref?.book && /\s/.test(t)) out.push({ text: ref.heRef ?? t, kind: "place" });
    for (const c of askCompletions(q)) add(c, COMMENTATOR_NAMES.some((n) => c.endsWith(n)) ? "person" : "book");
    for (const h of history.filter(has)) add(h, "history");
    for (const x of SUGGEST.filter(has)) add(x, "suggest");
    return out.slice(0, 10);
  }, [q, history]);
  const go = (v: string) => {
    const x = v.trim();
    if (!x) return;
    setQ(x);
    setMenu(false);
    rememberQuestion(x);
    onDone?.();
    // בדף הבית: מראה מקום מלא ("שמות כ") נפתח ישר במסך הלימוד
    const ref = jump ? parseHebrewRef(x) : null;
    router.push(ref ? studyHref(ref.urlRef) : `/ask?q=${encodeURIComponent(x)}`);
  };
  return (
    <div>
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        go(q);
      }}
      className={`relative flex items-center gap-1 rounded-xl border border-muted/50 bg-surface p-1.5 transition-shadow focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--accent-soft)] ${compact ? "" : "sm:p-2"}`}
    >
      <Icon name="search" className="ms-2 text-lg text-muted" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => (setQ(e.target.value), setMenu(true), setActive(-1))}
        onFocus={() => setMenu(!autoFocus || !!q.trim())}
        onClick={() => setMenu(true)}
        onBlur={() => setTimeout(() => setMenu(false), 150)}
        onKeyDown={(e) => {
          if (!menu && options.length && e.key === "ArrowDown") return e.preventDefault(), setMenu(true);
          if (!menu || !options.length) return;
          if (e.key === "ArrowDown") (e.preventDefault(), setActive((a) => (a + 1) % options.length));
          else if (e.key === "ArrowUp") (e.preventDefault(), setActive((a) => (a <= 0 ? options.length - 1 : a - 1)));
          else if (e.key === "Escape") setMenu(false);
          else if (e.key === "Tab" && active >= 0) (e.preventDefault(), setQ(options[active].text), setActive(-1));
          else if (e.key === "Enter" && active >= 0) (e.preventDefault(), go(options[active].text));
        }}
        autoFocus={autoFocus && settingsStore.get().autoFocus !== false}
        maxLength={200}
        role="combobox"
        aria-expanded={menu && options.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        aria-label="שאלה לספרייה"
        placeholder="פסוק, דף, מפרש או נושא"
        className="min-w-0 flex-1 bg-transparent px-2 py-2 text-base outline-none sm:text-lg placeholder:text-muted"
      />
      {menu && options.length > 0 && (
        <ul id={listId} role="listbox" aria-label="השלמות" className="animate-pop absolute inset-x-0 top-full z-40 mt-1 max-h-80 overflow-y-auto rounded-2xl border border-line bg-[var(--pop)] p-1 text-start shadow-2xl" data-ask-menu>
          {options.map((o, i) => (
            <li
              key={o.text}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(o.text)}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-sm ${i === active ? "bg-accent-soft text-ink" : "hover:bg-surface-2"}`}
            >
              <span aria-hidden className="w-5 text-center text-xs"><Icon name={KIND[o.kind][0]} /></span>
              <span className="min-w-0 flex-1 truncate">{o.text}</span>
              <span className="text-[10px] text-muted">{KIND[o.kind][1]}</span>
            </li>
          ))}
          <li role="presentation" className="px-3 pt-1 text-[10px] text-muted">↑↓ בחירה · Enter שאל · Tab השלמה · Esc סגירה</li>
        </ul>
      )}
      <button
        type="button"
        onClick={() => setKbd((v) => !v)}
        aria-pressed={kbd}
        aria-label="מקלדת עברית על המסך"
        title="מקלדת עברית על המסך"
        className="press shrink-0 rounded-lg px-1.5 py-1 text-sm text-muted hover:text-gold"
        data-kbd-toggle
      >
        <Icon name="keyboard" />
      </button>
      {voiceOk && (
        <button
          type="button"
          onClick={listen}
          aria-pressed={listening}
          aria-label={listening ? "הפסקת ההקשבה" : "שאלה בקול (מיקרופון)"}
          title="שאלו בקול"
          className={`press shrink-0 rounded-lg px-1.5 py-1 text-sm ${listening ? "animate-pulse text-accent" : "text-muted hover:text-gold"}`}
          data-voice-ask
        >
          <Icon name="mic" />
        </button>
      )}
      <kbd className="hidden shrink-0 rounded border border-line px-1.5 text-[10px] text-muted sm:inline" title="קיצור מקלדת מכל מקום">Ctrl+K</kbd>
      <button type="submit" className="seal press shrink-0 rounded-lg px-5 py-2 font-semibold">
        {jump ? "חיפוש" : "שאל"}
      </button>
    </form>
    {listening && <p role="status" className="mt-1 text-center text-xs text-accent">מקשיבים… אמרו את השאלה בעברית</p>}
    {listening && <VoiceWave />}
    {voiceMsg && <p role="status" className="mt-1 text-center text-xs text-muted">{voiceMsg}</p>}
    {kbd && <HebrewKeyboard onKey={(k) => (setQ((v) => applyVirtualKey(v, k)), inputRef.current?.focus())} />}
    </div>
  );
}
