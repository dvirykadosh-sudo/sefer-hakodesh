"use client";

import { useEffect } from "react";

/** j / k — מעבר בין חלקי התשובה (כמו בקוראי חדשות) */
export default function AskKeys() {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.ctrlKey || e.metaKey || e.altKey || (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable))) return;
      if (e.key !== "j" && e.key !== "k") return;
      const list = [...document.querySelectorAll<HTMLElement>("[data-ask-section]")];
      if (!list.length) return;
      const cur = list.findIndex((el) => el === document.activeElement || el.contains(document.activeElement));
      const top = list.findIndex((el) => el.getBoundingClientRect().top > 90);
      const from = cur >= 0 ? cur : e.key === "j" ? (top < 0 ? list.length : top) - 1 : top < 0 ? list.length : top;
      const next = list[Math.max(0, Math.min(list.length - 1, from + (e.key === "j" ? 1 : -1)))];
      e.preventDefault();
      next.focus({ preventScroll: true });
      next.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  return (
    <p className="no-print hidden text-center text-xs text-muted lg:block" data-ask-keys>
      <kbd className="rounded border border-line px-1">j</kbd> / <kbd className="rounded border border-line px-1">k</kbd> — מעבר בין חלקי התשובה
    </p>
  );
}
