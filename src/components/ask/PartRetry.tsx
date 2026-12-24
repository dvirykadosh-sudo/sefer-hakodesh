"use client";

import { useState } from "react";
import type { AskAnswer, AskSection } from "@/lib/ask";
import AskSectionView from "./AskSectionView";

/** חלקים בתשובה שלא נטענו: ניסיון חוזר לכל חלק לבד, בלי לטעון הכול מחדש */
export default function PartRetry({ q, problems }: { q: string; problems: string[] }) {
  const [state, setState] = useState<Record<string, "busy" | "empty" | "failed" | AskSection[]>>({});
  const retry = async (label: string) => {
    setState((s) => ({ ...s, [label]: "busy" }));
    try {
      const r = await fetch(`/api/ask?q=${encodeURIComponent(q)}&part=${encodeURIComponent(label)}`);
      const a = (await r.json()) as AskAnswer;
      if (!r.ok || a.problems.some((p) => p.startsWith(`${label}:`))) throw new Error();
      const kinds: Record<string, AskSection["kind"]> = { "טקסט המקור": "ref", "הפירושים": "comments", "מפת המחלוקות": "disputes", "פרופיל המפרש": "commentator", "הנושא": "topic", "המילון": "word", "החיפוש": "search" };
      const got = a.sections.filter((x) => x.kind === kinds[label]);
      setState((s) => ({ ...s, [label]: got.length ? got : "empty" }));
    } catch {
      setState((s) => ({ ...s, [label]: "failed" }));
    }
  };
  return (
    <div className="space-y-4">
      <div role="status" className="rounded-lg border border-line bg-surface-2 p-4 text-sm">
        <p>חלק מהתשובה לא נטען:</p>
        <ul className="mt-2 space-y-2">
          {problems.map((p) => {
            const label = p.split(":")[0];
            const st = state[label];
            return (
              <li key={p} className="flex flex-wrap items-center gap-3">
                <span>{Array.isArray(st) ? `${label}: נטען` : st === "empty" ? `${label}: לא נמצא דבר` : st === "failed" ? `${label}: עדיין לא נטען` : p}</span>
                {!Array.isArray(st) && st !== "empty" && (
                  <button type="button" disabled={st === "busy"} onClick={() => retry(label)} className="press min-h-9 rounded-lg border border-line px-3 hover:border-accent disabled:opacity-50" data-part-retry>
                    {st === "busy" ? "טוען…" : "ניסיון חוזר"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {Object.entries(state).map(([k, st]) => Array.isArray(st) && st.map((s, i) => <AskSectionView key={k + i} s={s} />))}
    </div>
  );
}
