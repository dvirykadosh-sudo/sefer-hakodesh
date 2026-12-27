"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { feedbackText } from "@/lib/feedback";
import InfoDialog from "./InfoDialog";
export default function PageFeedback() {
  const path = usePathname() ?? "/", [open, setOpen] = useState(false), [t, setT] = useState(""), [c, setC] = useState(""), [trap, setTrap] = useState(""), [msg, setMsg] = useState(""), box = "mt-1 w-full rounded-lg border border-line bg-bg p-3 text-lg";
  const send = async () => { setMsg("שולח…"); try { const r = await fetch("/api/reports", { method: "POST", body: JSON.stringify({ disputeId: "page", text: feedbackText(path, t, c), website: trap }) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error); setT(""); setMsg("תודה. ההצעה הגיעה לעורך האתר."); } catch (e) { setMsg((e as Error).message || "השליחה נכשלה. נסו שוב."); } };
  return <><button type="button" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent" onClick={() => { setOpen(true); setMsg(""); }} data-page-feedback>הצעה או תיקון לדף הזה</button>
    {open && <InfoDialog title="הצעה או תיקון לדף הזה" onClose={() => setOpen(false)}><form onSubmit={(e) => { e.preventDefault(); void send(); }}><label className="block text-lg">מה כדאי לשנות?<textarea rows={4} required minLength={5} maxLength={700} value={t} onChange={(e) => setT(e.target.value)} className={box} /></label><label className="mt-3 block text-lg">שם לפרסום בדף התודות, אם ההצעה תתקבל (לא חובה)<input value={c} maxLength={40} onChange={(e) => setC(e.target.value)} className={box} /></label><input value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" name="website" /><p className="mt-2 text-muted">נשלחים הטקסט וכתובת הדף. בלי שם, ההצעה נשארת אנונימית.</p><button className="btn btn-1 mt-3" disabled={t.trim().length < 5}>שליחה</button><p role="status" className="mt-2 min-h-7">{msg}</p></form></InfoDialog>}</>;
}
