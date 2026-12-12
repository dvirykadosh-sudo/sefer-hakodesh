"use client";

import { useState } from "react";

/** דיווח קצר על טעות במחלוקת — נשמר ללוח העורך */
export default function ReportError({ disputeId, label = "🚩 מצאתם טעות? דווחו", prompt = "מה הטעות? (ציטוט, מראה מקום, שיטה שמיוחסת למפרש לא נכון…)" }: { disputeId: string; label?: string; prompt?: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [contact, setContact] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function send() {
    setState("busy");
    setMsg("");
    try {
      const res = await fetch("/api/reports", { method: "POST", body: JSON.stringify({ disputeId, text, contact, website: trap }) });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMsg(j.error ?? (res.status === 429 ? "שלחתם כמה דיווחים ברצף — נסו שוב בעוד מעט" : "השליחה נכשלה"));
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setMsg("אין חיבור לשרת. בדקו את הרשת ונסו שוב.");
      setState("error");
    }
  }

  if (state === "done")
    return (
      <p className="mt-6 rounded-2xl border border-line bg-surface px-4 py-3 text-sm" role="status" data-report-done>
        תודה! הדיווח הועבר לעורכים 🙏
      </p>
    );
  return (
    <div className="mt-6 text-sm" data-report>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="press rounded-full border border-line px-3 py-1 text-xs text-muted hover:text-ink" data-report-open>
        {label}
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="animate-pop mt-2 space-y-2 rounded-2xl border border-line bg-surface p-4"
        >
          <label className="block">
            {prompt}
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={1000} required className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2" data-report-text />
          </label>
          <label className="block">
            איך לחזור אליכם? (לא חובה)
            <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120} className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2" />
          </label>
          <input value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" name="website" />
          {msg && (
            <p role="alert" className="text-[var(--c-bavli)]">
              {msg}
            </p>
          )}
          <button type="submit" disabled={state === "busy" || text.trim().length < 5} className="press rounded-full bg-accent px-4 py-1.5 font-bold text-bg disabled:opacity-50" data-report-send>
            {state === "busy" ? "שולחים…" : state === "error" ? "ניסיון חוזר" : "שליחה"}
          </button>
        </form>
      )}
    </div>
  );
}
