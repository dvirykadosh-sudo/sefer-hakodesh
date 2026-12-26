"use client";

import { sure } from "@/lib/sure";
import { useState } from "react";

/** עריכה גורפת: בחירת כמה מחלוקות ופעולה אחת על כולן */
export default function BulkDisputes({ items }: { items: { id: string; topic: string; heRef: string }[] }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [action, setAction] = useState<"hide" | "publish" | "now" | "note">("note");
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n; });
  const run = async () => {
    if (action === "hide" && !await sure(`להסתיר ${picked.size} מחלוקות מהאתר? אפשר לשחזר אותן מכאן.`)) return;
    if (action === "publish" && !value) return setMsg("חסר תאריך");
    setBusy(true);
    let ok = 0;
    for (const id of picked) {
      const r = action === "hide"
        ? await fetch(`/api/admin/disputes?id=${encodeURIComponent(id)}`, { method: "DELETE" })
        : await fetch("/api/admin/disputes", { method: "PATCH", body: JSON.stringify(action === "note" ? { id, internalNote: value } : { id, publishAt: action === "now" ? "" : new Date(value).toISOString() }) });
      if (r.ok) ok++;
    }
    setBusy(false);
    setMsg(ok === picked.size ? `בוצע ב-${ok} מחלוקות` : `בוצע ב-${ok} מתוך ${picked.size}. נסו שוב על השאר`);
    if (ok) setTimeout(() => window.location.reload(), 900);
  };
  return (
    <details className="mb-3 rounded-xl border border-line bg-surface p-4 text-sm" data-bulk>
      <summary className="cursor-pointer font-semibold">עריכה גורפת</summary>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="press rounded-md border border-line px-3 py-1" onClick={() => setPicked(picked.size === items.length ? new Set() : new Set(items.map((i) => i.id)))}>{picked.size === items.length ? "ניקוי הבחירה" : "בחירת הכול"}</button>
        <label>פעולה <select value={action} onChange={(e) => (setAction(e.target.value as typeof action), setValue(""))} className="rounded-md border border-line bg-bg px-2 py-1"><option value="note">הערה פנימית</option><option value="publish">תזמון פרסום</option><option value="now">פרסום מיידי</option><option value="hide">הסתרה</option></select></label>
        {action === "note" && <input value={value} onChange={(e) => setValue(e.target.value)} aria-label="הערה פנימית" placeholder="ריק = מחיקת ההערה" className="rounded-md border border-line bg-bg px-2 py-1" />}
        {action === "publish" && <input type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} aria-label="מועד הפרסום" className="rounded-md border border-line bg-bg px-2 py-1" />}
        <button type="button" disabled={!picked.size || busy} onClick={() => void run()} className="press rounded-md bg-accent px-4 py-1 font-semibold text-bg disabled:opacity-40">{busy ? "מבצע…" : `ביצוע על ${picked.size}`}</button>
        <span role="status">{msg}</span>
      </div>
      <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto">
        {items.map((i) => <li key={i.id}><label className="flex gap-2"><input type="checkbox" checked={picked.has(i.id)} onChange={() => toggle(i.id)} className="accent-[var(--color-accent)]" />{i.topic} <span className="text-muted">· {i.heRef}</span></label></li>)}
      </ul>
    </details>
  );
}
