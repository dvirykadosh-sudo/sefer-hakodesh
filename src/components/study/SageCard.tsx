"use client";

import { useEffect, useState } from "react";
import { SAGES } from "@/data/sages";

/** כרטיס פרופיל שנפתח בלחיצה (או Enter) על שם חכם בטקסט */
export default function SageCard() {
  const [slug, setSlug] = useState<string | null>(null);
  useEffect(() => {
    const open = (e: Event) => {
      const el = (e.target as Element).closest?.("[data-sage]");
      if (!el) return;
      // לא לבחור את הקטע בלחיצה על שם, ולא לסמן טקסט
      e.preventDefault();
      e.stopPropagation();
      setSlug(el.getAttribute("data-sage"));
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSlug(null);
      else if (e.key === "Enter" || e.key === " ") open(e);
    };
    document.addEventListener("click", open, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("click", open, true);
      document.removeEventListener("keydown", key, true);
    };
  }, []);

  const p = slug ? SAGES[slug] : null;
  if (!p) return null;
  return (
    <div role="dialog" aria-label={p.he} data-sage-card className="no-print fixed inset-x-3 bottom-20 z-50 mx-auto max-w-sm rounded-2xl border-2 border-gold/50 bg-surface p-4 shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-serif text-lg font-bold">{p.he}</h2>
        <button type="button" autoFocus onClick={() => setSlug(null)} aria-label="סגירה" className="press h-7 w-7 shrink-0 rounded-full bg-surface-2">
          ✕
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">
        {p.role} · {p.era} · {p.place}
      </p>
      <p className="mt-2 text-sm leading-relaxed">{p.about}</p>
    </div>
  );
}
