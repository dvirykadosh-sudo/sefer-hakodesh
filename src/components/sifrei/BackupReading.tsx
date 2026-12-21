"use client";

import { useRef, useState } from "react";
import { sifreiReadStore } from "@/lib/sifrei-reading";

/** גיבוי ושחזור של הסימניות והמשך הקריאה בספרי הקודש (קובץ JSON מקומי) */
export default function BackupReading() {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const exportIt = () => {
    const blob = new Blob([JSON.stringify({ v: 1, ...sifreiReadStore.get() })], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sifrei-hakodesh-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg("הגיבוי הורד.");
  };
  const importIt = async (f: File | undefined) => {
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!j || typeof j !== "object" || !Array.isArray(j.marks)) throw new Error("bad");
      // המיזוג עובר דרך ה-migrate של המאגר: ערכים לא תקינים נזרקים
      sifreiReadStore.set((cur) => {
        const keys = new Set(cur.marks.map((m) => `${m.code}/${m.unit}`));
        const extra = (j.marks as typeof cur.marks).filter((m) => m && typeof m.code === "string" && typeof m.unit === "string" && !keys.has(`${m.code}/${m.unit}`));
        return { last: cur.last ?? (j.last && typeof j.last.code === "string" ? j.last : null), marks: [...cur.marks, ...extra].slice(0, 200), pos: { ...(j.pos && typeof j.pos === "object" ? j.pos : {}), ...cur.pos } };
      });
      setMsg("השחזור הושלם.");
    } catch {
      setMsg("הקובץ אינו גיבוי תקין.");
    }
  };
  return (
    <details className="mt-6 rounded-2xl border border-line bg-surface px-4 py-3 text-sm" data-backup-reading>
      <summary className="cursor-pointer font-semibold">גיבוי ושחזור של הסימניות והמשך הקריאה</summary>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={exportIt} className="press rounded-xl border-2 border-line px-3 py-1.5 font-semibold hover:border-accent">⬇ הורד גיבוי</button>
        <button type="button" onClick={() => file.current?.click()} className="press rounded-xl border-2 border-line px-3 py-1.5 font-semibold hover:border-accent">⬆ שחזר מקובץ</button>
        <input ref={file} type="file" accept="application/json" className="sr-only" aria-label="קובץ גיבוי" onChange={(e) => void importIt(e.target.files?.[0])} />
        <span role="status" className="text-muted">{msg}</span>
      </div>
    </details>
  );
}
