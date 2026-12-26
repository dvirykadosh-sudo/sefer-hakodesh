"use client";

import { sugyaOutline, SUGYA_LABELS } from "@/lib/study-maps";
import { ASKS } from "@/lib/talk";
import type { StudyText } from "@/lib/sefaria";

/** תרשים זרימה של הסוגיה: תחנה לכל שלב, וחץ אל הבא אחריו */
export default function SugyaFlow({ text, selected, onSelect }: { text: StudyText; selected: number; onSelect: (n: number) => void }) {
  const nodes = sugyaOutline(text.segments);
  if (nodes.length < 3) return null;
  const now = nodes.findLast((x) => x.n <= selected)?.n;
  return (
    <details className="fl no-print" open data-sugya-flow={nodes.length}>
      <summary>מהלך הסוגיה</summary>
      <ol>{nodes.map((x) => <li key={x.n} data-kind={ASKS.has(x.kind) ? "ask" : x.depth ? "reply" : "base"}><button type="button" aria-current={x.n === now ? "step" : undefined} onClick={() => onSelect(x.n)}><b>{SUGYA_LABELS[x.kind]}</b><span>{x.excerpt.split(" ").slice(0, 6).join(" ")}…</span></button></li>)}</ol>
      <p>הזיהוי אוטומטי, לפי מילות הפתיחה.</p>
    </details>
  );
}
