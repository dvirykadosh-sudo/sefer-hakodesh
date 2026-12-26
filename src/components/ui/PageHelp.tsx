"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import InfoDialog from "./InfoDialog";
import Icon from "./Icon";
import { helpFor } from "@/data/page-help";
/** כפתור עזרה קטן בפינה: מסביר את הכלי הפתוח */
export default function PageHelp() {
  const p = usePathname() ?? "/", h = helpFor(p), [open, setOpen] = useState(false);
  if (!h || /^\/(embed|display)/.test(p)) return null;
  return <><button type="button" className="ph no-print" onClick={() => setOpen(true)} aria-label="עזרה לדף הזה" title="עזרה לדף הזה" data-page-help><Icon name="help" /></button>
    {open && <InfoDialog title="איך משתמשים בדף הזה" onClose={() => setOpen(false)}><ul className="space-y-3 text-lg leading-relaxed">{h.map((x) => <li key={x} className="border-b border-line pb-3">{x}</li>)}</ul><p className="mt-4"><a href="/help" className="text-accent underline underline-offset-4">העזרה המלאה</a></p></InfoDialog>}</>;
}
