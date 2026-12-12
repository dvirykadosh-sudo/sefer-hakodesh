"use client";

import { useEffect } from "react";
import { focusables, topModal, trapTarget } from "@/lib/focus-trap";

/** מאזין אחד לכל האתר: Tab נשאר בתוך החלון המודאלי הפתוח (U194, N444) */
export default function FocusTrap() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
      const modal = topModal(document);
      if (!modal) return;
      const list = focusables(modal);
      const target = trapTarget(list, document.activeElement, e.shiftKey, document.activeElement === modal);
      if (target) {
        e.preventDefault();
        target.focus();
      } else if (!list.length) {
        e.preventDefault();
        modal.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
