"use client";

import { useEffect, useState } from "react";
/** קריאה שקטה: נשארת רק עמודת הטקסט. Escape או הכפתור מחזירים הכול */
export default function QuietReading() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("quiet", on);
    if (!on) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOn(false); };
    addEventListener("keydown", k);
    return () => { removeEventListener("keydown", k); document.documentElement.classList.remove("quiet"); };
  }, [on]);
  return <button type="button" aria-pressed={on} onClick={() => setOn(!on)} data-quiet className={on ? "press quiet-exit no-print" : "press ur-btn"}>{on ? "חזרה לתצוגה המלאה" : "קריאה שקטה"}</button>;
}
