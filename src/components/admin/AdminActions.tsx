"use client";

import { sure } from "@/lib/sure";
import Icon from "@/components/ui/Icon";
import { useState } from "react";

/** כפתורי פעולה קטנים בלוח העורך: דחיית הצעה, מחיקת מחלוקת, יציאה */
export function RejectButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="press rounded-lg border border-line px-3 py-1 text-xs hover:border-[var(--c-bavli)]">
        דחייה
      </button>
    );
  return (
    <span className="flex items-center gap-1">
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="סיבה (לא חובה)" className="w-40 rounded-lg border border-line bg-bg px-2 py-1 text-xs" />
      <button
        onClick={async () => {
          await fetch(`/api/admin/suggestions/${id}`, { method: "POST", body: JSON.stringify({ action: "reject", note }) });
          window.location.reload();
        }}
        className="press rounded-lg bg-[var(--c-bavli)] px-3 py-1 text-xs text-bg"
      >
        לדחות
      </button>
    </span>
  );
}

export function DeleteDisputeButton({ id, topic }: { id: string; topic: string }) {
  return (
    <button
      onClick={async () => {
        if (!await sure(`להסתיר את המחלוקת "${topic}" מהאתר? אפשר לשחזר אותה מלוח העורך.`)) return;
        await fetch(`/api/admin/disputes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        window.location.reload();
      }}
      className="text-xs text-muted hover:text-[var(--c-bavli)]"
      data-soft-delete
    >
      הסתרה
    </button>
  );
}

/** שחזור מחלוקת מוסתרת, או מחיקה סופית */
export function RestoreDisputeButtons({ id, topic }: { id: string; topic: string }) {
  return (
    <span className="flex items-center gap-3">
      <button
        onClick={async () => {
          await fetch("/api/admin/disputes", { method: "PATCH", body: JSON.stringify({ id, action: "restore" }) });
          window.location.reload();
        }}
        className="press rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-bg"
        data-restore
      >
        שחזור
      </button>
      <button
        onClick={async () => {
          if (!await sure(`למחוק את "${topic}" סופית? לא ניתן לבטל.`)) return;
          await fetch(`/api/admin/disputes?id=${encodeURIComponent(id)}&hard=1`, { method: "DELETE" });
          window.location.reload();
        }}
        className="text-xs text-muted hover:text-[var(--c-bavli)]"
        data-hard-delete
      >
        מחיקה סופית
      </button>
    </span>
  );
}

/** הערה פנימית, פרסום מתוזמן ו"מחלוקת היום" ידנית */
export function DisputeMeta({ id, note, publishAt, featuredOn }: { id: string; note: string | null; publishAt: string | null; featuredOn: string | null }) {
  const toLocal = (iso: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const [n, setN] = useState(note ?? "");
  const [pub, setPub] = useState(toLocal(publishAt));
  const [feat, setFeat] = useState(featuredOn ?? "");
  const [msg, setMsg] = useState("");
  const save = async () => {
    setMsg("שומר…");
    const res = await fetch("/api/admin/disputes", { method: "PATCH", body: JSON.stringify({ id, internalNote: n, publishAt: pub ? new Date(pub).toISOString() : "", featuredOn: feat }) });
    setMsg(res.ok ? "נשמר ✓" : "השמירה נכשלה");
  };
  return (
    <details className="mt-1 text-xs" data-dispute-meta>
      <summary className="cursor-pointer text-muted">
        הערה / תזמון{note ? " · יש הערה" : ""}
        {publishAt ? " · מתוזמן" : ""}
        {featuredOn ? ` · מחלוקת היום: ${featuredOn}` : ""}
      </summary>
      <div className="mt-2 grid gap-2 rounded-xl bg-surface-2 p-3 sm:grid-cols-3">
        <label className="sm:col-span-3">
          הערה פנימית (לא מוצגת לציבור)
          <textarea value={n} onChange={(e) => setN(e.target.value)} rows={2} className="mt-0.5 w-full rounded-lg border border-line bg-bg px-2 py-1" data-meta-note />
        </label>
        <label>
          פרסום מתוזמן (ריק = גלוי עכשיו)
          <input type="datetime-local" value={pub} onChange={(e) => setPub(e.target.value)} className="mt-0.5 w-full rounded-lg border border-line bg-bg px-2 py-1" data-meta-publish />
        </label>
        <label>
          ״מחלוקת היום״ בתאריך
          <input type="date" value={feat} onChange={(e) => setFeat(e.target.value)} className="mt-0.5 w-full rounded-lg border border-line bg-bg px-2 py-1" data-meta-featured />
        </label>
        <span className="flex items-end gap-2">
          <button type="button" onClick={save} className="press rounded-lg bg-accent px-3 py-1 font-semibold text-bg" data-meta-save>
            שמירה
          </button>
          <span role="status" className="text-muted">
            {msg}
          </span>
        </span>
      </div>
    </details>
  );
}

export function CloseReportButton({ id, thanks }: { id: string; thanks?: boolean }) {
  return (
    <button
      onClick={async () => {
        await fetch(`/api/admin/reports/${id}${thanks ? "?thanks=1" : ""}`, { method: "POST" });
        window.location.reload();
      }}
      className="press rounded-lg border border-line px-3 py-1 text-xs"
      data-close-report
    >
      {thanks ? "התקבל, לפרסם את השם בתודות" : "סגירה (טופל)"}
    </button>
  );
}

export function LogoutButton() {
  return (
    <button
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.reload();
      }}
      className="text-sm text-muted hover:text-ink"
    >
      יציאה
    </button>
  );
}

type ImportRow = { i: number; topic: string; ok: boolean; result?: string; error?: string };

/** ייבוא מחלוקות מקובץ JSON: קודם בדיקה (בלי שמירה), ואז ייבוא */
export function ImportDisputes() {
  const [file, setFile] = useState<unknown[] | null>(null);
  const [name, setName] = useState("");
  const [rows, setRows] = useState<ImportRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const send = async (dryRun: boolean) => {
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch("/api/admin/disputes/import", { method: "POST", body: JSON.stringify({ disputes: file, dryRun }) });
      const j = (await r.json()) as { results?: ImportRow[]; error?: string };
      if (!j.results) throw new Error(j.error ?? "הייבוא נכשל");
      setRows(j.results);
      if (!dryRun && j.results.some((x) => x.ok)) setTimeout(() => window.location.reload(), 1500);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "הייבוא נכשל");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="rounded-2xl border border-line p-4 text-sm" data-admin-import>
      <p className="font-semibold">ייבוא מחלוקות מקובץ JSON</p>
      <p className="mt-1 text-xs text-muted">מערך מחלוקות בפורמט של קובצי הזרע (או {"{ \"disputes\": [...] }"}). מחלוקת באותו מקום ונושא — מתעדכנת.</p>
      <label className="press mt-2 inline-block cursor-pointer rounded-lg border border-line px-3 py-1">
        בחירת קובץ…
        <input
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setRows(null);
            setErr(null);
            try {
              const j = JSON.parse(await f.text()) as unknown;
              const list = Array.isArray(j) ? j : Array.isArray((j as { disputes?: unknown[] })?.disputes) ? (j as { disputes: unknown[] }).disputes : null;
              if (!list) throw new Error();
              setFile(list);
              setName(`${f.name} · ${list.length} מחלוקות`);
            } catch {
              setFile(null);
              setErr("הקובץ אינו JSON של מחלוקות");
            }
          }}
        />
      </label>
      {name && <span className="ms-2 text-muted">{name}</span>}
      {file && (
        <span className="ms-2 inline-flex gap-2">
          <button type="button" disabled={busy} onClick={() => send(true)} className="press rounded-lg border border-line px-3 py-1 disabled:opacity-50">
            בדיקה בלבד
          </button>
          <button type="button" disabled={busy} onClick={async () => { if (await sure(`לייבא ${file.length} מחלוקות?`)) send(false); }} className="press rounded-lg bg-accent px-3 py-1 font-semibold text-bg disabled:opacity-50">
            ייבוא
          </button>
        </span>
      )}
      {err && <p role="alert" className="mt-2 text-[var(--c-bavli)]">{err}</p>}
      {rows && (
        <ul className="mt-2 max-h-60 space-y-0.5 overflow-y-auto text-xs" role="status">
          {rows.map((r) => (
            <li key={r.i}>
              {r.ok ? "✓" : "✗"} {r.topic} — {r.ok ? r.result : r.error}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface VerifyRow {
  id: string;
  topic: string;
  heRef: string;
  ok: boolean;
  errors: string[];
  warnings: string[];
  oks: number;
}

/** דוח אימות ציטוטים בממשק: מריץ את בדיקת verify-seed על כל המחלוקות במסד */
export function VerifyReport() {
  const [state, setState] = useState<{ status: "idle" | "loading" | "done" | "error"; rows?: VerifyRow[]; error?: string; at?: string }>({ status: "idle" });
  const [onlyBad, setOnlyBad] = useState(true);
  const run = async () => {
    setState({ status: "loading" });
    try {
      const r = await fetch("/api/admin/verify");
      const j = (await r.json()) as { rows?: VerifyRow[]; error?: string; at?: string };
      if (!r.ok || !j.rows) throw new Error(j.error ?? "הבדיקה נכשלה");
      setState({ status: "done", rows: j.rows, at: j.at });
    } catch (e) {
      setState({ status: "error", error: e instanceof Error ? e.message : "הבדיקה נכשלה" });
    }
  };
  const rows = state.rows ?? [];
  const bad = rows.filter((r) => !r.ok || r.warnings.length);
  const shown = onlyBad ? bad : rows;
  return (
    <section className="rounded-3xl border border-line bg-surface p-5" data-verify-report>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-2xl font-bold">אימות ציטוטים</h2>
        <button type="button" onClick={run} disabled={state.status === "loading"} className="press rounded-lg border border-accent px-4 py-1.5 text-sm font-semibold text-accent disabled:opacity-50" data-verify-run>
          {state.status === "loading" ? "בודקים מול Sefaria… (עד כמה דקות)" : state.status === "done" ? "↻ בדיקה חוזרת" : "הרצת בדיקה לכל המחלוקות"}
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">אותה בדיקה של npm run verify:seed: עיגון, מראי מקום, וכל ציטוט במירכאות — אות באות מול Sefaria.</p>
      {state.status === "error" && (
        <p role="alert" className="mt-3 rounded-xl bg-accent-soft p-3 text-sm">
          <Icon name="sad" /> {state.error}{" "}
          <button type="button" onClick={run} className="font-semibold underline">
            נסו שוב
          </button>
        </p>
      )}
      {state.status === "done" && (
        <>
          <p className="mt-3 text-sm" data-verify-summary>
            {bad.length ? `${bad.length} מתוך ${rows.length} מחלוקות דורשות תשומת לב` : `כל ${rows.length} המחלוקות תקינות`}
            <label className="ms-3 text-xs text-muted">
              <input type="checkbox" checked={onlyBad} onChange={(e) => setOnlyBad(e.target.checked)} /> רק בעייתיות
            </label>
          </p>
          <ul className="mt-2 space-y-2 text-sm">
            {shown.map((r) => (
              <li key={r.id} className={`rounded-xl border p-2 ${r.ok ? (r.warnings.length ? "border-[var(--c-yerushalmi)]" : "border-line") : "border-[var(--c-bavli)]"}`} data-verify-row={r.ok ? "ok" : "bad"}>
                <b>{r.ok ? (r.warnings.length ? <Icon name="warning" /> : "✓") : "✗"} {r.topic}</b> <span className="text-xs text-muted">· {r.heRef} · {r.oks} בדיקות תקינות</span>{" "}
                <a href={`/admin/disputes/${encodeURIComponent(r.id)}`} className="text-xs text-accent underline">
                  עריכה
                </a>
                {[...r.errors, ...r.warnings].map((m) => (
                  <p key={m} className="text-xs text-muted">
                    • {m}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
