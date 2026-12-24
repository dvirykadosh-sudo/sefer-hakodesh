"use client";

import { useEffect, useState } from "react";

const SEL = "a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary";

function targets(): HTMLElement[] {
  const dialogs = [...document.querySelectorAll<HTMLElement>("[role=dialog][aria-modal=true]")];
  const root: ParentNode = dialogs[dialogs.length - 1] ?? document;
  return [...root.querySelectorAll<HTMLElement>(SEL)].filter((e) => {
    if (e.closest("[inert]") || e.tabIndex < 0) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  });
}

/** שליטה במתג אחד: הסימון עובר לבד בין הפקדים שעל המסך, ורווח או Enter לוחצים על המסומן */
export default function SwitchScan({ seconds }: { seconds: number }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    let cur: HTMLElement | null = null;
    const step = () => {
      if (document.hidden) return;
      const list = targets();
      if (!list.length) return;
      const i = cur ? list.indexOf(cur) : -1;
      // בסוף המסך גוללים הלאה וממשיכים
      if (i === list.length - 1 && scrollY + innerHeight < document.documentElement.scrollHeight - 4) {
        window.scrollBy({ top: innerHeight * 0.8 });
        cur = null;
        return;
      }
      cur?.removeAttribute("data-switch-current");
      cur = list[(i + 1) % list.length];
      cur.setAttribute("data-switch-current", "");
      cur.focus({ preventScroll: true });
    };
    const id = window.setInterval(step, seconds * 1000);
    step();
    return () => {
      window.clearInterval(id);
      cur?.removeAttribute("data-switch-current");
    };
  }, [paused, seconds]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === "Escape" && setPaused((p) => !p);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  return (
    <p role="status" className="no-print pointer-events-none fixed start-3 top-16 z-[70] rounded-full border border-line bg-surface px-3 py-1 text-xs shadow" data-switch-scan>
      {paused ? "סריקה מושהית (Esc להמשך)" : "סריקה: רווח או Enter לבחירה, Esc להשהיה"}
    </p>
  );
}
