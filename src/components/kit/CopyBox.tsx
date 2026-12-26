"use client";

import { useState } from "react";
/** טקסט להעתקה. האישור מופיע בתוך הכפתור עצמו */
export default function CopyBox({ text, label = "העתקה", ltr }: { text: string; label?: string; ltr?: boolean }) {
  const [ok, setOk] = useState<boolean | null>(null);
  const go = async () => { let r = true; try { await navigator.clipboard.writeText(text); } catch { r = false; } setOk(r); setTimeout(() => setOk(null), 2200); };
  return <div className="cb" data-ok={ok === true || undefined}><code dir={ltr ? "ltr" : undefined}>{text}</code><button type="button" onClick={go} aria-live="polite">{ok === null ? label : ok ? "הועתק" : "ההעתקה נחסמה"}</button></div>;
}
