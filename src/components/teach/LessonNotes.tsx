"use client";
import { useEffect, useState } from "react";
import { copyText } from "@/lib/toast";
const enc = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), dec = (s: string) => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))).slice(0, 2000); } catch { return ""; } };
/** הערות המורה נכנסות לקישור עצמו (אחרי הסולמית), ולכן אינן נשלחות לשרת */
export default function LessonNotes() {
  const [t, setT] = useState("");
  useEffect(() => { const m = location.hash.match(/^#n=([\w-]+)$/); if (m) { const id = setTimeout(() => setT(dec(m[1])), 0); return () => clearTimeout(id); } }, []);
  return <section className="mt-6" data-lesson-notes><label className="text-lg font-bold">ההערות שלי לשיעור<textarea value={t} maxLength={2000} rows={3} onChange={(e) => setT(e.target.value)} className="mt-1 block w-full rounded-lg border border-line bg-bg p-3 text-lg font-normal" /></label><button type="button" className="btn btn-2 no-print mt-3" onClick={() => copyText(`${location.origin}${location.pathname}${location.search}${t.trim() ? `#n=${enc(t.trim())}` : ""}`, "הקישור לשיעור הועתק, עם ההערות")}>העתקת קישור לשיעור</button></section>;
}
