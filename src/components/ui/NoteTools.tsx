"use client";

import { useState, type RefObject } from "react";

/** סרגל קטן לתיבת הערה: הדגשה, רשימה וניקוד בסיסי. ההערה עצמה נשארת טקסט פשוט */
export default function NoteTools({ target, value, onChange }: { target: RefObject<HTMLTextAreaElement | null>; value: string; onChange: (v: string) => void }) {
  const [msg, setMsg] = useState("");
  const btn = "press rounded-md border border-line px-3 py-1 text-xs hover:border-accent disabled:opacity-40";
  const bold = () => {
    const t = target.current;
    const [a, b] = t ? [t.selectionStart, t.selectionEnd] : [value.length, value.length];
    onChange(`${value.slice(0, a)}**${value.slice(a, b) || "טקסט"}**${value.slice(b)}`);
    t?.focus();
  };
  const nikud = async () => {
    const r = await fetch("/api/lashon", { method: "POST", body: JSON.stringify({ text: value }) }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    if (!r) return setMsg("הניקוד לא זמין כרגע");
    onChange(r.text);
    setMsg(r.known === r.total ? "הניקוד נוסף. כדאי לעבור עליו" : `נוקדו ${r.known} מתוך ${r.total} מילים`);
  };
  return (
    <span className="no-print mt-1 flex flex-wrap items-center gap-1.5" role="group" aria-label="עיצוב ההערה">
      <button type="button" className={`${btn} font-bold`} onClick={bold}>הדגשה</button>
      <button type="button" className={btn} onClick={() => (onChange(!value || value.endsWith("\n") ? `${value}• ` : `${value}\n• `), target.current?.focus())}>רשימה</button>
      <button type="button" className={btn} disabled={!value.trim()} onClick={() => void nikud()} title="לפי הניקוד הנפוץ בתנ״ך. כדאי לבדוק" data-auto-nikud>ניקוד</button>
      <span role="status" className="text-xs text-muted">{msg}</span>
    </span>
  );
}
