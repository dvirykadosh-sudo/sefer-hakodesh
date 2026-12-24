"use client";

import { useState } from "react";
import { savePageTracked } from "@/lib/offline";

/** שמירת קבוצת דפים בלחיצה אחת, שני דפים בכל פעם כדי לא להעמיס על החיבור */
export default function OfflinePacks({ packs, onDone }: { packs: { he: string; x: string; pages: string[] }[]; onDone: () => void }) {
  const [busy, setBusy] = useState(-1), [msg, setMsg] = useState("");
  const save = async (i: number) => {
    setBusy(i);
    const list = [...packs[i].pages];
    let ok = 0, bad = 0;
    const work = async () => { for (let p = list.shift(); p; p = list.shift()) { try { await savePageTracked(p); ok++; } catch { bad++; } setMsg(`נשמרו ${ok} מתוך ${packs[i].pages.length} דפים`); } };
    await Promise.all([work(), work()]);
    setMsg(bad ? `נשמרו ${ok} דפים, ו־${bad} לא נשמרו. אפשר לנסות שוב.` : `${packs[i].he}: הכול שמור במכשיר.`);
    setBusy(-1); onDone();
  };
  return (
    <section className="rounded-3xl border border-line bg-surface p-5" aria-labelledby="pk-h"><h2 id="pk-h" className="font-serif text-xl font-bold">חבילות לשמירה</h2><p className="mt-1 text-muted">כדאי לשמור לפני טיול, טיסה או מקום בלי קליטה.</p>
      <ul className="mt-2" data-packs>{packs.map((p, i) => <li key={p.he} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3"><span><b>{p.he}</b><span className="block text-muted">{p.x}, {p.pages.length} דפים</span></span><button type="button" disabled={busy >= 0} onClick={() => save(i)} className="press min-h-12 rounded-lg border border-line px-5 font-semibold hover:border-accent disabled:opacity-60">{busy === i ? "שומר" : "שמירה"}</button></li>)}</ul><p role="status" className="mt-3 min-h-6">{msg}</p></section>
  );
}
