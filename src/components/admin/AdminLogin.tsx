"use client";

import Icon from "@/components/ui/Icon";
import { useState } from "react";

export default function AdminLogin({ disabled, code2 = false }: { disabled: boolean; code2?: boolean }) {
  const [pw, setPw] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (disabled)
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-surface p-8 text-center">
        <p className="text-4xl"><Icon name="lock" /></p>
        <h1 className="mt-3 font-serif text-2xl font-bold">העריכה כבויה בשרת זה</h1>
        <p className="mt-2 text-sm text-muted">כדי להפעיל את לוח העורך, הגדירו את משתנה הסביבה <code dir="ltr">ADMIN_PASSWORD</code> והפעילו את השרת מחדש.</p>
      </div>
    );
  return (
    <form
      className="animate-pop mx-auto max-w-sm space-y-4 rounded-3xl border border-line bg-surface p-8 shadow-lg"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr("");
        const r = await fetch("/api/admin/login", { method: "POST", body: JSON.stringify({ password: pw, code }) });
        if (r.ok) window.location.reload();
        else {
          setErr(((await r.json()) as { error?: string }).error ?? "הכניסה נכשלה");
          setBusy(false);
        }
      }}
    >
      <p className="text-center text-4xl"><Icon name="lock" /></p>
      <h1 className="text-center font-serif text-2xl font-bold">כניסת עורכים</h1>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus aria-label="סיסמה" placeholder="סיסמה" className="w-full rounded-xl border border-line bg-bg px-3 py-2 outline-none focus:border-accent" />
      {code2 && <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-label="קוד מאפליקציית האימות" placeholder="קוד בן 6 ספרות" className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-center tabular-nums outline-none focus:border-accent" />}
      {err && <p className="text-sm text-[var(--c-bavli)]">{err}</p>}
      <button disabled={busy || !pw || (code2 && code.length !== 6)} className="press w-full rounded-xl bg-accent py-2 font-semibold text-bg disabled:opacity-50">
        כניסה
      </button>
    </form>
  );
}
