"use client";

import Icon from "@/components/ui/Icon";
import StudyTimers from "./StudyTimers";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_SETTINGS, settingsStore, type NikudMode, type ReaderSettings, type ViewMode } from "@/lib/reader";
import { ttsSupported } from "@/lib/browser-tools";
import { useClientValue } from "@/lib/local-store";

interface Props {
  view: ViewMode;
  onView: (v: ViewMode) => void;
  settings: ReaderSettings;
  hasEnglish: boolean;
  query: string;
  onQuery: (q: string) => void;
  matchCount: number;
  matchIndex: number;
  onMatchStep: (dir: 1 | -1) => void;
  speaking: boolean;
  onToggleSpeak: () => void;
  /** שורת הכלים הנוספים פתוחה */
  tools: boolean;
  focus: boolean;
  onToggleFocus: () => void;
}

const VIEWS: [ViewMode, string, string][] = [
  ["clean", "✨", "נקייה"],
  ["continuous", "📖", "רציפה"],
  ["daf", "📜", "צורת הדף"],
];

const NIKUD: [NikudMode, string][] = [
  ["full", "ניקוד וטעמים"],
  ["no-teamim", "ניקוד בלבד"],
  ["hard", "ניקוד חלקי"],
  ["none", "ללא ניקוד"],
];

export function useClickOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

export default function ReaderToolbar(p: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const settingsRef = useClickOutside(settingsOpen, () => setSettingsOpen(false));
  const inputRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<ReaderSettings>) => settingsStore.set((s) => ({ ...s, ...patch }));
  const s = p.settings;
  const tts = useClientValue(ttsSupported, false);

  // "/" או Ctrl+F פותחים חיפוש בדף
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f")) {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const iconBtn = (active: boolean) =>
    `press flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg px-2 text-base ${active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"}`;

  return (
    <div className="no-print flex flex-wrap items-center gap-1">
      {s.simple ? (
        <button type="button" onClick={() => set({ simple: false })} className="press min-h-9 rounded-lg border border-line px-3 text-sm font-semibold hover:border-accent" data-full-view>
          לתצוגה המלאה
        </button>
      ) : (
        <div role="radiogroup" aria-label="מצב תצוגה" className="flex rounded-lg bg-surface-2 p-0.5 text-sm">
          {VIEWS.map(([v, icon, label]) => (
            <button
              key={v}
              role="radio"
              aria-checked={p.view === v}
              onClick={() => p.onView(v)}
              title={`תצוגה ${label}`}
              className={`press rounded-md px-3 py-1.5 ${p.view === v ? "bg-bg font-semibold text-accent shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-ink"}`}
            >
              <span className="sm:hidden"><Icon name={icon} /></span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      )}

      {searchOpen ? (
        <div className="animate-pop flex h-9 items-center gap-1 rounded-xl border border-accent bg-surface px-2">
          <span aria-hidden><Icon name="search" /></span>
          <input
            ref={inputRef}
            value={p.query}
            onChange={(e) => p.onQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") p.onMatchStep(e.shiftKey ? -1 : 1);
              if (e.key === "Escape") {
                p.onQuery("");
                setSearchOpen(false);
              }
            }}
            placeholder="חיפוש בדף (גם בלי ניקוד)"
            aria-label="חיפוש בדף"
            className="w-36 bg-transparent text-sm outline-none sm:w-48"
          />
          {p.query.trim().length >= 2 && (
            <span className="whitespace-nowrap text-xs text-muted" aria-live="polite">
              {p.matchCount ? `${p.matchIndex + 1}/${p.matchCount}` : "אין תוצאות"}
            </span>
          )}
          <button onClick={() => p.onMatchStep(-1)} aria-label="התוצאה הקודמת" className="px-1 text-muted hover:text-ink">↑</button>
          <button onClick={() => p.onMatchStep(1)} aria-label="התוצאה הבאה" className="px-1 text-muted hover:text-ink">↓</button>
          <button onClick={() => (p.onQuery(""), setSearchOpen(false))} aria-label="סגירת החיפוש" className="px-1 text-muted hover:text-ink">✕</button>
        </div>
      ) : (
        <button className={iconBtn(false)} onClick={() => (setSearchOpen(true), setTimeout(() => inputRef.current?.focus(), 0))} title="חיפוש בדף ( / )">
          <Icon name="search" />
        </button>
      )}

      {tts && (
        <button className={iconBtn(p.speaking)} onClick={p.onToggleSpeak} title={p.speaking ? "עצירת ההקראה" : "הקראת הדף"} aria-pressed={p.speaking}>
          {p.speaking ? <Icon name="stop" /> : <Icon name="sound" />}
        </button>
      )}

      {!s.simple && (p.tools || s.dictionary) && <button className={iconBtn(s.dictionary)} onClick={() => set({ dictionary: !s.dictionary })} title="מצב מילון: לחיצה על מילה מציגה פירוש (או לחיצה כפולה בכל מצב)" aria-pressed={s.dictionary}>
        <Icon name="books" />
      </button>}

      {p.hasEnglish && !s.simple && (p.tools || s.english) && (
        <button className={iconBtn(s.english)} onClick={() => set({ english: !s.english })} title="תרגום לאנגלית" aria-pressed={s.english}>
          EN
        </button>
      )}

      {!s.simple && (p.tools || p.focus) && <button className={iconBtn(p.focus)} onClick={p.onToggleFocus} title="מצב ריכוז — רק הטקסט (z)" aria-pressed={p.focus}>
        <Icon name="target" />
      </button>}

      {!s.simple && <span className={p.tools ? "contents" : "hidden"}><StudyTimers /></span>}

      <div className="relative" ref={settingsRef}>
        <button className={iconBtn(settingsOpen)} onClick={() => setSettingsOpen((o) => !o)} aria-expanded={settingsOpen} title="הגדרות קריאה">
          Aא
        </button>
        {settingsOpen && (
          <div className="animate-pop scrollbar-thin absolute end-0 top-11 z-40 max-h-[75vh] w-72 space-y-4 overflow-y-auto rounded-2xl border border-line bg-surface p-4 text-sm shadow-2xl">
            <a href="/settings" className="block text-xs font-semibold text-accent hover:underline">
              עוד הגדרות: ריווח אותיות, סרגל קריאה, שם ה׳, גודל ממשק ←
            </a>
            <div className="grid grid-cols-3 gap-1" role="group" aria-label="גודל מהיר">
              {(
                [
                  ["קטן", 0.9],
                  ["בינוני", 1],
                  ["גדול", 1.3],
                ] as const
              ).map(([label, v]) => (
                <button key={label} onClick={() => set({ scale: v })} className={`rounded-lg border py-1 ${Math.abs(s.scale - v) < 0.01 ? "border-accent bg-accent-soft font-semibold" : "border-line"}`} style={{ fontSize: `${0.7 + v * 0.2}rem` }}>
                  {label}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="flex justify-between">
                <span>גודל גופן</span>
                <span className="text-muted">{Math.round(s.scale * 100)}%</span>
              </span>
              <input type="range" min={0.8} max={1.8} step={0.05} value={s.scale} onChange={(e) => set({ scale: +e.target.value })} className="mt-1 w-full accent-[var(--color-accent)]" />
            </label>
            <label className="block">
              <span className="flex justify-between">
                <span>ריווח שורות</span>
                <span className="text-muted">{s.leading.toFixed(1)}</span>
              </span>
              <input type="range" min={1.5} max={2.6} step={0.1} value={s.leading} onChange={(e) => set({ leading: +e.target.value })} className="mt-1 w-full accent-[var(--color-accent)]" />
            </label>
            <fieldset>
              <legend className="mb-1">ניקוד</legend>
              <div className="grid grid-cols-2 gap-1">
                {NIKUD.map(([m, label]) => (
                  <button key={m} onClick={() => set({ nikud: m })} className={`rounded-lg border px-1 py-1 text-xs ${s.nikud === m ? "border-accent bg-accent-soft font-semibold" : "border-line"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-1">גופן המקור</legend>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    ["serif", "מסורתי", "font-serif"],
                    ["sans", "מודרני", "font-sans"],
                    ["noto", "נוטו סריף", "reader-noto"],
                    ["david", "דוד", "reader-david"],
                  ] as const
                ).map(([f, label, cls]) => (
                  <button key={f} onClick={() => set({ font: f })} style={f === "noto" ? { fontFamily: '"Noto Serif Hebrew", serif' } : f === "david" ? { fontFamily: '"David Libre", serif' } : undefined} className={`rounded-lg border py-1 ${cls} ${s.font === f ? "border-accent bg-accent-soft font-semibold" : "border-line"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block">
              <span className="flex justify-between">
                <span>גודל הפירושים</span>
                <span className="text-muted">{Math.round(s.commentScale * 100)}%</span>
              </span>
              <input type="range" min={0.8} max={1.5} step={0.05} value={s.commentScale} onChange={(e) => set({ commentScale: +e.target.value })} className="mt-1 w-full accent-[var(--color-accent)]" />
            </label>
            <fieldset>
              <legend className="mb-1">רוחב הטקסט</legend>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ["narrow", "צר"],
                    ["normal", "רגיל"],
                    ["wide", "רחב"],
                  ] as const
                ).map(([w, label]) => (
                  <button key={w} onClick={() => set({ width: w })} className={`rounded-lg border py-1 text-xs ${s.width === w ? "border-accent bg-accent-soft font-semibold" : "border-line"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            {(
              [
                ["justify", "יישור לשני הצדדים"],
                ["numbers", "מספרי קטעים"],
                ["badges", "תגיות מחלוקות ופירושים"],
                ["contrast", "ניגודיות גבוהה"],
                ["motion", "אנימציות"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex items-center justify-between gap-2">
                <span>{label}</span>
                <input type="checkbox" checked={s[k]} onChange={(e) => set({ [k]: e.target.checked })} className="h-4 w-4 accent-[var(--color-accent)]" />
              </label>
            ))}
            <fieldset className="space-y-2 border-t border-line pt-3" data-reading-aids>
              <legend className="mb-1 font-semibold">עזרי קריאה</legend>
              {(
                [
                  ["living", "מפרשים בשני שולי הטקסט (מחשב)"],
                  ["talk", "גמרא כשיחה: דובר, שאלה ותשובה"],
                  ["targumLine", "תרגום מתחת לפסוק (אונקלוס/יונתן)"],
                  ["talmudMarks", "סימני מבנה בגמרא (ת״ר, איבעיא להו…)"],
                  ["gloss", "ראשי תיבות וארמית — פירוש בריחוף"],
                  ["rashiPlain", "פענוח רש״י בלשון ברורה מתחת לפירוש"],
                  ["sages", "סימון תנאים ואמוראים (כרטיס בלחיצה)"],
                  ["rashiSource", "טקסט המקור בכתב רש״י"],
                  ["beitMidrash", "רקע של בית מדרש"],
                  ["names", "צביעת שמות אנשים ומקומות (תנ״ך)"],
                  ["rare", "סימון צורות שמופיעות פעם אחת בתנ״ך"],
                  ["ttsAshkenazi", "הקראה בהברה אשכנזית"],
                  ["steinsaltz", "ביאור שטיינזלץ מתחת לקטע"],
                  ["memorize", "מצב שינון — הסתרת הטקסט"],
                  ["magnify", "זכוכית מגדלת למילה"],
                  ["dyslexia", "קריאה נוחה לדיסלקציה"],
                  ["frame", "מסגרת דף מעוטרת"],
                  ["dropCap", "אות פותחת מעוטרת"],
                  ["simple", "מצב פשוט — פחות כפתורים"],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="flex items-center justify-between gap-2">
                  <span>{label}</span>
                  <input type="checkbox" checked={!!s[k]} onChange={(e) => set({ [k]: e.target.checked })} className="h-4 w-4 accent-[var(--color-accent)]" data-aid={k} />
                </label>
              ))}
            </fieldset>
            <label className="flex items-center justify-between gap-2">
              <span>
                פירושים <span className="font-rashi">בכתב רש״י</span>
              </span>
              <input type="checkbox" checked={s.rashi} onChange={(e) => set({ rashi: e.target.checked })} className="h-4 w-4 accent-[var(--color-accent)]" />
            </label>
            {tts && (
              <label className="block">
                <span className="flex justify-between">
                  <span>מהירות הקראה</span>
                  <span className="text-muted">×{s.ttsRate.toFixed(1)}</span>
                </span>
                <input type="range" min={0.5} max={1.6} step={0.1} value={s.ttsRate} onChange={(e) => set({ ttsRate: +e.target.value })} className="mt-1 w-full accent-[var(--color-accent)]" />
              </label>
            )}
            {tts && (
              <label className="block">
                <span>אחרי כל קטע — להקריא גם את:</span>
                <select value={s.ttsCommentator ?? ""} onChange={(e) => set({ ttsCommentator: e.target.value })} className="mt-1 w-full rounded-lg border border-line bg-bg px-2 py-1" data-tts-commentator>
                  <option value="">בלי מפרש</option>
                  {TTS_COMMENTATORS.map(([en, he]) => (
                    <option key={en} value={en}>
                      {he}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button onClick={() => settingsStore.set(DEFAULT_SETTINGS)} className="w-full rounded-lg border border-line py-1 text-xs text-muted hover:text-ink">
              איפוס להגדרות ברירת המחדל
            </button>
            <button onClick={() => window.dispatchEvent(new Event("sefer:keyboard-help"))} className="w-full rounded-lg py-1 text-xs text-muted hover:text-ink">
              קיצורי מקלדת (?)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** מפרשים להקראה אחרי כל קטע (נטענים מראש ברוב הספרים) */
const TTS_COMMENTATORS: [string, string][] = [
  ["Rashi", "רש״י"],
  ["Onkelos", "אונקלוס"],
  ["Ramban", "רמב״ן"],
  ["Ibn Ezra", "אבן עזרא"],
  ["Sforno", "ספורנו"],
  ["Bartenura", "ברטנורא"],
  ["Tosafot", "תוספות"],
  ["Metzudat David", "מצודת דוד"],
  ["Penei Moshe", "פני משה"],
];
