"use client";

import Icon from "@/components/ui/Icon";
import { useMemo, useState } from "react";
import type { StudyText } from "@/lib/sefaria";
import InfoDialog from "@/components/ui/InfoDialog";
import Avatar from "@/components/fun/Avatar";
import { centuryLabel, chapterTimeline, SUGYA_LABELS, sugyaOutline, type SugyaKind } from "@/lib/study-maps";
import { pairStore } from "./StudyMaps";

/** ציר הדורות של הפרק: מי מהמפרשים פירש איזה קטע, מהמוקדם למאוחר */
export function TimelineDialog({ text, onSelect, onClose }: { text: StudyText; onSelect: (n: number) => void; onClose: () => void }) {
  const groups = useMemo(() => chapterTimeline(text), [text]);
  const total = text.segments.length;
  return (
    <InfoDialog title={`ציר הדורות של ${text.heRef}`} onClose={onClose} wide>
      <div data-chapter-timeline>
        <p className="mb-3 text-sm text-muted">כל משבצת היא קטע בפרק, מימין לשמאל. ככל שהיא כהה יותר, יש בה יותר פירושים. לחיצה עוברת לקטע. ״בערך״ — לפי ימי חייו של המפרש.</p>
        {groups.length === 0 && <p className="text-muted">אין מפרשים בפרק הזה.</p>}
        <ol className="space-y-4 border-s-2 border-gold/50 ps-4">
          {groups.map((g) => (
            <li key={g.century ?? "x"}>
              <h3 className="font-bold text-gold">{g.century ? centuryLabel(g.century) : "הזמן לא ידוע"}</h3>
              <ul className="mt-1 space-y-1.5">
                {g.rows.map((r) => (
                  <li key={r.en} className="grid items-center gap-x-3 gap-y-1 sm:grid-cols-[14rem_1fr]">
                    <span className="flex min-w-0 items-center gap-2 text-sm">
                      <Avatar name={r.he} colorKey={r.en} size="sm" />
                      <span className="truncate font-semibold">{r.he}</span>
                      {r.year && <span className="shrink-0 text-xs text-muted">{r.approx ? "בערך " : ""}{r.year}</span>}
                    </span>
                    <span className="flex h-6 w-full gap-px" role="group" aria-label={`${r.he}: פירושים ב-${Object.keys(r.segments).length} מתוך ${total} קטעים`}>
                      {text.segments.map((s) => {
                        const c = r.segments[s.n] ?? 0;
                        return c ? (
                          <button key={s.n} type="button" onClick={() => (onSelect(s.n), onClose())} title={`קטע ${s.label}: ${c} פירושים`} aria-label={`קטע ${s.label}: ${c} פירושים של ${r.he}`} className="min-w-0 flex-1 rounded-sm bg-accent transition hover:bg-gold" style={{ opacity: Math.min(1, 0.45 + c * 0.14) }} />
                        ) : (
                          <span key={s.n} className="min-w-0 flex-1 rounded-sm bg-surface-2" />
                        );
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </InfoDialog>
  );
}

const KIND_ICON: Record<SugyaKind, string> = { source: "📜", question: "❓", proof: "🔎", objection: "⚡", answer: "✅", refutation: "⛔", conclusion: "🏁", halakha: "⚖️" };

/** מבנה הסוגיה כעץ, לפי מילות המפתח של הגמרא */
export function SugyaDialog({ text, onSelect, onClose }: { text: StudyText; onSelect: (n: number) => void; onClose: () => void }) {
  const nodes = useMemo(() => sugyaOutline(text.segments), [text.segments]);
  return (
    <InfoDialog title={`מבנה הסוגיה — ${text.heRef}`} onClose={onClose} wide>
      <div data-sugya-outline>
        <p className="mb-3 rounded-xl bg-accent-soft/60 px-3 py-2 text-sm">הזיהוי אוטומטי, לפי מילות הפתיחה של כל קטע (״תא שמע״, ״מיתיבי״, ״לא קשיא״). הוא עוזר להתמצא ואינו פירוש; ייתכנו טעויות.</p>
        {nodes.length === 0 ? (
          <p className="text-muted">לא זוהו מילות מפתח בעמוד הזה.</p>
        ) : (
          <ol className="space-y-1">
            {nodes.map((x) => (
              <li key={x.n} className={x.depth ? "ms-6 border-s-2 border-line ps-3" : ""}>
                <button type="button" onClick={() => (onSelect(x.n), onClose())} className="press flex w-full items-start gap-2 rounded-xl px-2 py-1.5 text-start hover:bg-surface-2">
                  <Icon name={KIND_ICON[x.kind]} />
                  <span className="min-w-0">
                    <span className="text-xs font-bold text-gold">
                      {SUGYA_LABELS[x.kind]} · {x.marker} · קטע {x.label}
                    </span>
                    <span className="block font-serif">{x.excerpt}…</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </InfoDialog>
  );
}

export function PairDialog({ urlRef, segment, onClose }: { urlRef: string; segment: number; onClose: () => void }) {
  const cur = pairStore.use();
  const [a, setA] = useState(cur?.names[0] ?? "");
  const [b, setB] = useState(cur?.names[1] ?? "");
  const [every, setEvery] = useState(cur?.every ?? 1);
  const input = "mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2 outline-none focus:border-accent";
  return (
    <InfoDialog title="לימוד בזוג על המכשיר הזה" onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          pairStore.set({ names: [a.trim().slice(0, 20) || "לומד א׳", b.trim().slice(0, 20) || "לומד ב׳"], start: segment, every, urlRef });
          onClose();
        }}
        data-pair-form
      >
        <p className="text-sm text-muted">האתר יראה מי קורא עכשיו, ויחליף תור תוך כדי ההתקדמות בפרק.</p>
        <label className="block text-sm font-semibold">
          מי מתחיל?
          <input className={input} value={a} onChange={(e) => setA(e.target.value)} placeholder="שם ראשון" />
        </label>
        <label className="block text-sm font-semibold">
          ומי ממשיך?
          <input className={input} value={b} onChange={(e) => setB(e.target.value)} placeholder="שם שני" />
        </label>
        <label className="block text-sm font-semibold">
          מתחלפים כל
          <select className={input} value={every} onChange={(e) => setEvery(Number(e.target.value))}>
            {[1, 2, 3, 5, 10].map((n) => (
              <option key={n} value={n}>
                {n === 1 ? "קטע אחד" : `${n} קטעים`}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="press w-full rounded-lg bg-accent py-2 font-bold text-bg">
          מתחילים
        </button>
      </form>
    </InfoDialog>
  );
}
