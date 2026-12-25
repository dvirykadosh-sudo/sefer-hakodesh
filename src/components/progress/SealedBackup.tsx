"use client";

import { useState } from "react";
import { downloadText } from "@/lib/browser-tools";
import { openText, sealText } from "@/lib/secret-box";

/** גיבוי לקובץ שאפשר לפתוח רק עם הסיסמה */
export default function SealedBackup({ collect, onOpen }: { collect: () => unknown; onOpen: (data: unknown) => boolean }) {
  const [pass, setPass] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), ok = pass.length >= 8;
  const make = async () => { setBusy(true); setMsg(""); try { downloadText(await sealText(JSON.stringify(collect()), pass), "sefer-backup-locked.json", "application/json"); setMsg("הקובץ ירד. בלי הסיסמה אי אפשר לפתוח אותו, וגם אנחנו לא נוכל לעזור."); } catch { setMsg("ההצפנה לא הצליחה בדפדפן הזה."); } setBusy(false); };
  const read = async (f: File | undefined) => { if (!f) return; if (f.size > 20_000_000) return setMsg("הקובץ גדול מדי."); setBusy(true); setMsg(""); const t = await openText(await f.text(), pass); let good = false; try { good = !!t && onOpen(JSON.parse(t)); } catch { /* לא גיבוי */ } setMsg(good ? "" : "הסיסמה שגויה, או שזה אינו גיבוי מוצפן של האתר."); setBusy(false); };
  const btn = "press inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-line px-4 hover:border-accent disabled:opacity-50";
  return (
    <form className="mt-6 border-t border-line pt-4" data-sealed onSubmit={(e) => { e.preventDefault(); if (ok && !busy) void make(); }}>
      <h3 className="font-semibold">גיבוי מוצפן</h3><p className="mt-1 text-sm text-muted">קובץ נעול בסיסמה שרק אתם יודעים. הסיסמה אינה נשמרת בשום מקום.</p>
      <label className="mt-2 block">סיסמה, לפחות 8 תווים<input type="password" autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} className="mt-1 block min-h-11 w-full max-w-xs rounded-lg border border-line bg-bg px-3" /></label>
      <div className="mt-3 flex flex-wrap gap-3"><button className={btn} disabled={!ok || busy}>{busy ? "רגע…" : "הורדת גיבוי נעול"}</button>
        <label className={`${btn} ${!ok || busy ? "opacity-50" : ""} focus-within:outline-2`}>פתיחת גיבוי נעול<input type="file" accept="application/json,.json" className="sr-only" disabled={!ok || busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void read(f); }} /></label></div>
      <p role="status" className="mt-2 text-sm">{msg}</p>
    </form>
  );
}
