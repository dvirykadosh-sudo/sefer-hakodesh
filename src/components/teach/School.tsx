"use client";

import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { toast } from "@/lib/toast";

export const schoolStore = createLocalStore<{ name: string; logo: string }>("sefer:school", { name: "", logo: "" }, (r) => {
  const x = (r ?? {}) as Record<string, unknown>;
  return { name: typeof x.name === "string" ? x.name.slice(0, 60) : "", logo: typeof x.logo === "string" && x.logo.startsWith("data:image/") && x.logo.length < 400_000 ? x.logo : "" };
});

/** הסמל מוקטן ונשמר במכשיר בלבד */
async function toLogo(f: File): Promise<string> {
  const b = await createImageBitmap(f), k = Math.min(1, 320 / Math.max(b.width, b.height)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
  c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}
export function SchoolForm() {
  const s = schoolStore.use(), [busy, setBusy] = useState(false);
  return (
    <details className="tch-school no-print" data-school-form>
      <summary>שם המוסד והסמל בראש הדף{s.name && <b>{s.name}</b>}</summary>
      <div>
        <label>שם בית הספר או הכיתה<input value={s.name} maxLength={60} autoComplete="off" onChange={(e) => schoolStore.set((v) => ({ ...v, name: e.target.value }))} /></label>
        <label>סמל<input type="file" accept="image/*" disabled={busy} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; setBusy(true); try { const logo = await toLogo(f); schoolStore.set((v) => ({ ...v, logo })); } catch { toast("לא הצלחנו לקרוא את התמונה", "warning"); } setBusy(false); }} /></label>
        {s.logo && <button type="button" className="btn btn-3" onClick={() => schoolStore.set((v) => ({ ...v, logo: "" }))}>הסרת הסמל</button>}
        <p>יופיע בכל הדפים שמדפיסים. נשמר רק במכשיר הזה.</p>
      </div>
    </details>
  );
}
/** ראש דף: שם המוסד והסמל. בלי שם ובלי סמל אין שורה */
export default function SchoolHead() {
  const s = schoolStore.use();
  if (!s.name && !s.logo) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <div className="tch-head" data-school-head>{s.logo && <img src={s.logo} alt="" />}{s.name && <span>{s.name}</span>}</div>;
}
