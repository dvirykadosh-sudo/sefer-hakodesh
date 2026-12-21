"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const KEYS: [string, string][] = [
  ["?", "רשימת הקיצורים"],
  ["/", "חיפוש"],
  ["Ctrl + K", "שאל — מכל מקום"],
  ["g ואז h", "דף הבית"],
  ["g ואז s", "ספרי הקודש"],
  ["g ואז d", "מחלוקות"],
  ["g ואז y", "הלכה יומית"],
  ["→ / ←", "בהלכה יומית: אתמול / מחר"],
  ["Esc", "יציאה ממצב קריאה ממוקד / סגירה"],
];

/** קיצורי מקלדת גלובליים + חלון עזרה ב-? (לא פעיל בזמן הקלדה בשדה) */
export default function ShortcutsHelp() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let g = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (e.ctrlKey || e.metaKey || e.altKey || t?.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "?") { e.preventDefault(); setOpen((o) => !o); return; }
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key === "/") { e.preventDefault(); router.push("/search"); return; }
      if (Date.now() - g < 1200) {
        const to = { h: "/", s: "/sifrei", d: "/disputes", y: "/halacha" }[e.key.toLowerCase()];
        g = 0;
        if (to) router.push(to);
        return;
      }
      if (e.key.toLowerCase() === "g") g = Date.now();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);
  useEffect(() => { if (open) closeBtn.current?.focus(); }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4" onClick={() => setOpen(false)} data-shortcuts>
      <div role="dialog" aria-modal="true" aria-labelledby="sc-title" className="w-full max-w-md rounded-3xl p-6" onClick={(e) => e.stopPropagation()}>
        <h2 id="sc-title" className="font-serif text-2xl font-bold text-gold">קיצורי מקלדת</h2>
        <dl className="mt-3 divide-y divide-line">
          {KEYS.map(([k, d]) => (
            <div key={k} className="flex items-center justify-between gap-3 py-2">
              <dt><kbd className="rounded-lg border border-line bg-surface px-2 py-0.5 font-sans text-sm font-bold">{k}</kbd></dt>
              <dd className="text-sm text-ink">{d}</dd>
            </div>
          ))}
        </dl>
        <button ref={closeBtn} type="button" onClick={() => setOpen(false)} className="press mt-4 w-full rounded-xl border-2 border-accent bg-accent-soft py-2 font-bold text-accent">סגור</button>
      </div>
    </div>
  );
}
