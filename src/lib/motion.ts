"use client";

/** האם מותר להפעיל אנימציה: לא "הפחתת תנועה" (מערכת או הגדרת האתר) */
export function motionOk(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (document.documentElement.classList.contains("reduce-motion")) return false;
  return true;
}
