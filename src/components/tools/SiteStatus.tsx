"use client";

import { useEffect, useState } from "react";
import { errorLogStore } from "@/lib/error-log";
import { recentPages } from "@/lib/recent-pages";

type R = [string, boolean | null, string];
const browser = () => { const u = navigator.userAgent; return `${/Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "דפדפן אחר"}, ${/Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) ? "iOS" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : "מערכת אחרת"}, מסך ${innerWidth}×${innerHeight}`; };
async function probe(): Promise<R[]> {
  const t0 = performance.now(); let up = false, db = false, ms = 0;
  try { const r = await fetch("/api/health", { cache: "no-store", signal: AbortSignal.timeout(15000) }); ms = Math.round(performance.now() - t0); const j = (await r.json()) as { db?: string }; up = true; db = j.db === "ok"; } catch { /* אין תשובה */ }
  let save = false; try { localStorage.setItem("sefer:probe", "1"); save = localStorage.getItem("sefer:probe") === "1"; localStorage.removeItem("sefer:probe"); } catch { /* חסום */ }
  const sw = "serviceWorker" in navigator && !!(await navigator.serviceWorker.getRegistration().catch(() => undefined));
  return [["חיבור לאינטרנט", navigator.onLine, navigator.onLine ? "מחובר" : "אין חיבור"], ["האתר", up, up ? `עונה תוך ${ms.toLocaleString("he-IL")} אלפיות שנייה` : "לא התקבלה תשובה"], ["מאגר המחלוקות", up ? db : null, db ? "זמין" : up ? "לא זמין כרגע" : "לא נבדק"], ["שמירת הערות והגדרות", save, save ? "עובדת" : "הדפדפן חוסם שמירה, למשל בגלישה פרטית"], ["קריאה בלי רשת", sw, sw ? "מוכנה" : "עוד לא מוכנה בדפדפן הזה"]];
}
export default function SiteStatus() {
  const [rows, setRows] = useState<R[]>([]), [text, setText] = useState(""), [info, setInfo] = useState(true), [st, setSt] = useState<"" | "busy" | "done" | "err">(""), [msg, setMsg] = useState(""), [env, setEnv] = useState(""), errs = errorLogStore.use(), pages = recentPages.use();
  const run = () => { setRows([]); void probe().then(setRows); };
  useEffect(() => { void probe().then((r) => { setRows(r); setEnv(browser()); }); }, []);
  const tech = [env, pages[0] && `הדף האחרון: ${pages.find((p) => p.href !== "/status")?.href ?? "לא ידוע"}`, ...errs.slice(0, 3).map((e) => `${e.path.split("?")[0]}: ${e.message.slice(0, 120)}`)].filter(Boolean).join("\n");
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setSt("busy"); setMsg("");
    try { const r = await fetch("/api/reports", { method: "POST", body: JSON.stringify({ disputeId: "bug", text: info ? `${text.trim().slice(0, 600)}\n\n${tech}`.slice(0, 1000) : text.trim() }) }), j = (await r.json().catch(() => ({}))) as { error?: string }; if (r.ok) { setSt("done"); setText(""); } else { setSt("err"); setMsg(j.error ?? "השליחה לא הצליחה. נסו שוב בעוד כמה דקות."); } } catch { setSt("err"); setMsg("אין חיבור לשרת. נסו שוב בעוד רגע."); }
  };
  const bad = rows.some((r) => r[1] === false && r[0] !== "קריאה בלי רשת");
  return (
    <div className="mt-10" data-status={rows.length ? (bad ? "bad" : "ok") : "wait"}>
      <p role="status" className="font-serif text-4xl font-bold">{!rows.length ? "בודקים…" : bad ? "יש משהו שלא עובד" : "הכול עובד"}</p>
      <dl className="mt-6 min-h-80 divide-y divide-line border-y border-line">{rows.map(([t, ok, d]) => <div key={t} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4 text-lg"><dt className="font-semibold">{t}</dt><dd className={ok === false ? "font-bold" : "text-muted"}>{d}</dd></div>)}</dl>
      <button type="button" onClick={run} className="press mt-5 min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent">בדיקה חוזרת</button>
      <section className="mt-14"><h2 className="font-serif text-4xl font-bold">דיווח על תקלה</h2><p className="mt-1 text-lg text-muted">הדיווח נשלח לעורך האתר, בלי שם ובלי פרטי קשר.</p>
        {st === "done" ? <p role="status" className="mt-6 text-2xl font-bold" data-sent>תודה, הדיווח נשלח.</p> : <form onSubmit={send} className="mt-4">
          <label className="block text-lg">מה קרה?<textarea required minLength={5} maxLength={600} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="למשל: לחצתי על הדפסה והדף יצא ריק" className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-lg" /></label>
          <label className="mt-3 flex min-h-12 items-center gap-3 text-lg"><input type="checkbox" checked={info} onChange={(e) => setInfo(e.target.checked)} className="h-6 w-6 accent-[var(--color-accent)]" />לצרף פרטים טכניים</label>
          {info && <pre className="whitespace-pre-wrap rounded-lg border border-line p-4 text-base text-muted" data-tech>{tech}</pre>}
          <button disabled={st === "busy"} className="press mt-5 min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg disabled:opacity-60">שליחת הדיווח</button><p role="alert" className="mt-3 min-h-7">{msg}</p></form>}</section>
    </div>
  );
}
