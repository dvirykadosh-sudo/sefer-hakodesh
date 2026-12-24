"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect } from "react";
import { askHistoryStore, askMetaStore, popularQuestions, rememberQuestion } from "./AskForm";
import { copyText, toast } from "@/lib/toast";
import { downloadText, renderShareImage, shareOrDownload, speakSequence, ttsSupported } from "@/lib/browser-tools";
import { settingsStore } from "@/lib/reader";
import { useState } from "react";
import { useClientValue } from "@/lib/local-store";
import { addToSheet } from "@/lib/reader";
import { timeAgoHe } from "@/lib/progress";

const tool = "press rounded-lg border border-line px-3 py-1 text-xs text-muted hover:border-gold hover:text-gold";

/** תמונת שיתוף לתשובה: השאלה, "בקצרה" והחלק הראשון כפי שמוצג */
async function shareAnswerImage(q: string, brief?: string | null) {
  try {
    const first = document.querySelector<HTMLElement>("[data-ask-section]");
    const c = first?.cloneNode(true) as HTMLElement | undefined;
    c?.querySelectorAll("button, [data-ask-why], .no-print, nav, a[target]").forEach((x) => x.remove());
    const body = (c?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 600);
    const html = [brief ? `בקצרה: ${brief}` : "", body].filter(Boolean).join(" — ");
    if (!html) return toast("אין עדיין תשובה לשתף", "🤷");
    const theme = document.documentElement.dataset.theme ?? "day";
    const blob = await renderShareImage({ html, heRef: `שאלה: ${q}`.slice(0, 60), subtitle: "שאל · ספר הקודש — תשובה מתוך המקורות", theme });
    const r = await shareOrDownload(blob, "ask-answer.png", q);
    toast(r === "shared" ? "שותף" : "התמונה ירדה למחשב", "🖼️");
  } catch {
    toast("לא הצלחנו ליצור תמונה — נסו שוב", "😕");
  }
}

/** רושם את השאלה בהיסטוריה (גם כשהגיעו מקישור); העתקת קישור, הדפסה ושמירה לדף המקורות */
export function AskAnswerTools({ q, brief }: { q: string; brief?: string | null }) {
  useEffect(() => rememberQuestion(q), [q]);
  const tts = useClientValue(ttsSupported, false);
  const [stop, setStop] = useState<null | (() => void)>(null);
  useEffect(() => () => stop?.(), [stop]);
  const readAloud = () => {
    if (stop) return stop();
    // הבקצרה + טקסט החלקים כפי שמוצגים (בלי כפתורים ושורות "למה")
    const parts = [brief ? `בקצרה: ${brief}` : "", ...[...document.querySelectorAll<HTMLElement>("[data-ask-section]")].map((el) => {
      const c = el.cloneNode(true) as HTMLElement;
      c.querySelectorAll("button, [data-ask-why], .no-print, nav").forEach((x) => x.remove());
      return (c.textContent ?? "").replace(/\s+/g, " ").trim();
    })].filter(Boolean);
    const st = settingsStore.get();
    const s = speakSequence(parts.map((text, id) => ({ id, text: text.slice(0, 1500) })), st.ttsRate, () => {}, { voice: st.ttsVoice, onDone: () => setStop(null) });
    setStop(() => () => (s(), setStop(null)));
  };
  return (
    <span className="flex flex-wrap justify-center gap-2">
      {tts && (
        <button type="button" onClick={readAloud} aria-pressed={!!stop} className={tool} data-ask-speak>
          {stop ? "עצירה" : "הקראת התשובה"}
        </button>
      )}
      <button type="button" onClick={() => copyText(location.href, "הקישור לתשובה הועתק")} className={tool}>
        העתקת קישור
      </button>
      <button
        type="button"
        onClick={() => {
          addToSheet({ kind: "text", title: `שאל: ${q}`, html: [`שאלה: ${q}`, brief ? `בקצרה: ${brief}` : "", location.href].filter(Boolean).join("\n") });
          toast("התשובה נוספה לדף המקורות", "📄");
        }}
        className={tool}
      >
        לדף המקורות
      </button>
      <button type="button" onClick={() => window.print()} className={tool}>
        הדפסה
      </button>
      <button type="button" onClick={() => void shareAnswerImage(q, brief)} className={tool} data-ask-image>
        תשובה כתמונה
      </button>
    </span>
  );
}

/** השאלות האחרונות (בדף שאל ללא שאלה) */
export function AskHistory() {
  const history = askHistoryStore.use();
  const meta = askMetaStore.use();
  if (!history.length) return null;
  const popular = popularQuestions(meta);
  return (
    <section aria-label="השאלות האחרונות שלך" className="mt-8">
      <p className="orn-rule text-sm">
        <span>השאלות האחרונות שלך</span>
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {history.slice(0, 12).map((h) => (
          <span key={h} className="inline-flex items-center overflow-hidden rounded-full border border-gold/30 bg-accent-soft text-sm hover:border-gold">
            <Link href={`/ask?q=${encodeURIComponent(h)}`} className="press py-1 ps-3 pe-1" title={meta[h] ? new Date(meta[h].at).toLocaleString("he-IL") : undefined}>
              <Icon name="history" /> {h}
              {meta[h] && <span className="ms-1.5 text-[11px] text-muted">{timeAgoHe(meta[h].at)}</span>}
            </Link>
            <button type="button" onClick={() => askHistoryStore.set((l) => l.filter((x) => x !== h))} aria-label={`מחיקת "${h}" מההיסטוריה`} className="px-2 py-1 text-xs text-muted hover:text-ink">
              ✕
            </button>
          </span>
        ))}
        <button
          type="button"
          onClick={() => downloadText(history.map((h) => `- [${h}](${location.origin}/ask?q=${encodeURIComponent(h)})`).join("\n"), "my-questions.md")}
          className="text-xs text-muted underline hover:text-ink"
        >
          ייצוא
        </button>
        <button
          type="button"
          onClick={() => {
            askHistoryStore.set([]);
            askMetaStore.set({});
          }}
          className="text-xs text-muted underline hover:text-ink"
        >
          ניקוי הכול
        </button>
      </div>
      {popular.length > 0 && (
        <div className="mt-5 text-center" data-ask-popular>
          <p className="text-xs font-semibold text-muted">השאלות שחזרתם אליהן הכי הרבה</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {popular.map((x) => (
              <Link key={x.q} href={`/ask?q=${encodeURIComponent(x.q)}`} className="press rounded-lg border border-line bg-surface px-3 py-1 text-sm hover:border-gold hover:text-gold">
                {x.q} <span className="text-xs text-muted">×{x.n}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
