"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { copyText } from "@/lib/toast";

/** חיצים ימינה/שמאלה = יום קודם/הבא; כפתור העתקה והדפסה */
export default function DayTools({ prev, next, textSelector }: { prev: string; next: string; textSelector: string }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || t?.closest("input,textarea,select,[contenteditable]")) return;
      // RTL: ימינה = אחורה (אתמול), שמאלה = קדימה (מחר)
      if (e.key === "ArrowRight") router.push(`/halacha?date=${prev}`);
      if (e.key === "ArrowLeft") router.push(`/halacha?date=${next}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, prev, next]);
  const copy = () => {
    const el = document.querySelector<HTMLElement>(textSelector);
    if (el) void copyText(el.innerText);
  };
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-2 print:hidden" data-day-tools>
      <button type="button" onClick={copy} className="press rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">📋 העתק את ההלכה</button>
      <button type="button" onClick={() => window.print()} className="press rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">🖨️ הדפס</button>
    </div>
  );
}
