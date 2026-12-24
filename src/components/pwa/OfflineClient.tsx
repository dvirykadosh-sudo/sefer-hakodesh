"use client";

import Icon from "@/components/ui/Icon";
import { NextSteps } from "@/components/ui/EmptyState";
import Link from "next/link";
import { useEffect, useState } from "react";
import OfflinePacks from "./OfflinePacks";
import { checkSavedIntegrity, listCachedPages, offlineMetaStore, offlinePrefsStore, offlineSupported, PAGES_CACHE, removePageTracked, RUNTIME_CACHE, savePageTracked, searchSaved } from "@/lib/offline";
import { heRefFromUrl } from "@/lib/refs";

const label = (path: string) => {
  const study = path.match(/^\/study\/(.+)$/);
  if (study) return `${heRefFromUrl(decodeURIComponent(study[1]))}`;
  const names: Record<string, string> = { "/": "דף הבית", "/me": "הלימוד שלי", "/sheet": "דף מקורות", "/disputes": "מחלוקות", "/plans": "תוכניות", "/commentators": "מפרשים" };
  return names[path] ?? (path.startsWith("/siddur") ? "סידור עדות המזרח" : path.startsWith("/sifrei") ? "ספרי הקודש" : path);
};

export default function OfflineClient({ packs }: { packs: { he: string; x: string; pages: string[] }[] }) {
  const [online, setOnline] = useState(true);
  const [saved, setSaved] = useState<string[] | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const meta = offlineMetaStore.use();
  const prefs = offlinePrefsStore.use();
  const [q, setQ] = useState("");
  const [offlineSupportedHere, setSupported] = useState(false);
  const [hits, setHits] = useState<{ path: string; snippet: string; count: number }[] | null>(null);
  const [integrity, setIntegrity] = useState<{ state: "idle" | "checking" | "done"; ok?: number; broken?: string[] }>({ state: "idle" });
  const [fixing, setFixing] = useState(false);

  const runSearch = async (v: string) => {
    if (v.trim().length < 2) return setHits(null);
    setHits(await searchSaved(v));
  };
  const runIntegrity = async () => {
    setIntegrity({ state: "checking" });
    const r = await checkSavedIntegrity();
    setIntegrity({ state: "done", ok: r.ok.length, broken: r.broken });
  };
  const fixBroken = async () => {
    setFixing(true);
    for (const p of integrity.broken ?? []) {
      if (navigator.onLine) await savePageTracked(p).catch(() => removePageTracked(p));
      else await removePageTracked(p);
    }
    setFixing(false);
    await runIntegrity();
    setSaved(await listCachedPages(PAGES_CACHE));
  };

  useEffect(() => {
    const upd = () => setOnline(navigator.onLine);
    upd();
    window.addEventListener("online", upd);
    window.addEventListener("offline", upd);
    setSupported(offlineSupported());
    if (offlineSupported()) {
      listCachedPages(PAGES_CACHE).then(setSaved);
      listCachedPages(RUNTIME_CACHE).then((r) => setRecent(r.filter((p) => p !== "/offline").reverse()));
    } else setSaved([]);
    return () => {
      window.removeEventListener("online", upd);
      window.removeEventListener("offline", upd);
    };
  }, []);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">{!online && <Icon name="offline" />} {online ? "לימוד בלי רשת" : "אין חיבור לאינטרנט"}</h1>
        <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">
          {online
            ? "במסך הלימוד לחצו על ״בלי רשת״ כדי לשמור פרק או דף — הוא ייפתח גם בלי חיבור, עם הפירושים שנטענו בו."
            : "הדף שביקשתם לא נשמר במכשיר. אלה הדפים שזמינים עכשיו:"}
        </p>
      </div>

      {online && offlineSupportedHere && <OfflinePacks packs={packs} onDone={() => listCachedPages(PAGES_CACHE).then(setSaved)} />}
      <section className="rounded-3xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-serif text-xl font-bold">שמורים לקריאה בלי רשת</h2>
        {saved === null ? (
          <p className="text-sm text-muted">טוען…</p>
        ) : saved.length === 0 ? (
          <>
            <p className="text-muted">עדיין לא נשמרו דפים. כדאי לשמור לפני נסיעה או לפני שבת.</p>
            {online && <NextSteps steps={[
              { href: "/siddur", icon: "menorah", title: "הסידור", text: "כל התפילות, בכפתור אחד" },
              { href: "/sifrei/gn", icon: "book", title: "ספר העיון על בראשית", text: "הורדת הספר כולו לקריאה" },
              { href: "/book/Psalms", icon: "music", title: "תהילים", text: "כל המזמורים עם המפרשים" },
            ]} />}
          </>
        ) : (
          <ul className="space-y-1.5">
            {saved.map((p) => (
              <li key={p} className="flex items-center justify-between gap-2">
                <a href={p} className="font-semibold hover:text-accent">
                  {meta[p]?.title ?? label(p)}
                  {meta[p] && <span className="ms-2 text-[11px] font-normal text-muted">נשמר {new Date(meta[p].savedAt).toLocaleDateString("he-IL")}</span>}
                </a>
                <button onClick={() => removePageTracked(p).then(() => setSaved((s) => s?.filter((x) => x !== p) ?? null))} className="text-xs text-muted hover:text-[var(--c-bavli)]">
                  הסרה
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5" data-offline-search>
        <h2 className="mb-2 font-serif text-xl font-bold">חיפוש בתוכן השמור</h2>
        <input
          type="search"
          value={q}
          onChange={(e) => (setQ(e.target.value), void runSearch(e.target.value))}
          placeholder="מילה או ביטוי — עובד גם בלי רשת"
          className="w-full rounded-xl border border-line bg-bg px-3 py-2 outline-none focus:border-accent"
          aria-label="חיפוש בתוכן השמור"
        />
        {hits && (
          <ul className="mt-3 space-y-2" aria-live="polite">
            {hits.length === 0 && <li className="text-sm text-muted">לא נמצא בדפים השמורים.</li>}
            {hits.map((h) => (
              <li key={h.path} data-offline-hit>
                <a href={h.path} className="block rounded-xl bg-surface-2 p-2 hover:bg-accent-soft">
                  <b>{meta[h.path]?.title ?? label(h.path)}</b> <span className="text-xs text-muted">· {h.count} הופעות</span>
                  <span className="block font-serif text-sm">{h.snippet}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5" data-offline-prefs>
        <h2 className="mb-2 font-serif text-xl font-bold">ניהול אוטומטי</h2>
        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.autoDaf} onChange={(e) => offlinePrefsStore.set((p) => ({ ...p, autoDaf: e.target.checked }))} data-offline-autodaf />
            מצב טיסה: לשמור את הדף היומי מראש בכל יום (כשיש רשת)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.autoRefresh} onChange={(e) => offlinePrefsStore.set((p) => ({ ...p, autoRefresh: e.target.checked }))} data-offline-autorefresh />
            לעדכן אוטומטית דפים שנשמרו לפני יותר משבוע
          </label>
          <label className="flex flex-wrap items-center gap-2">
            למחוק דפים שמורים שלא נפתחו
            <select value={prefs.cleanDays} onChange={(e) => offlinePrefsStore.set((p) => ({ ...p, cleanDays: Number(e.target.value) as typeof p.cleanDays }))} className="rounded-lg border border-line bg-bg px-2 py-0.5" data-offline-clean>
              <option value={0}>אף פעם</option>
              <option value={30}>חודש</option>
              <option value={90}>3 חודשים</option>
              <option value={180}>חצי שנה</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <button type="button" onClick={runIntegrity} disabled={integrity.state === "checking"} className="press rounded-lg border border-line px-3 py-1 hover:border-accent" data-offline-integrity>
            {integrity.state === "checking" ? "בודקים…" : "בדיקת שלמות התוכן השמור"}
          </button>
          {integrity.state === "done" && (
            <span role="status" data-offline-integrity-result>
              {integrity.broken?.length ? `${integrity.broken.length} דפים פגומים, ${integrity.ok} תקינים` : `כל ${integrity.ok} הדפים תקינים`}
            </span>
          )}
          {!!integrity.broken?.length && (
            <button type="button" onClick={fixBroken} disabled={fixing} className="press rounded-lg bg-accent px-3 py-1 font-semibold text-bg">
              {fixing ? "מתקנים…" : "תיקון (הורדה מחדש / הסרה)"}
            </button>
          )}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="mb-1 font-serif text-xl font-bold">ביקרתם לאחרונה</h2>
          <p className="mb-3 text-xs text-muted">נשמרו אוטומטית בביקור — עד 60 דפים, הישנים מתחלפים.</p>
          <ul className="flex flex-wrap gap-2">
            {recent.slice(0, 30).map((p) => (
              <li key={p}>
                <a href={p} className="inline-block rounded-lg bg-surface-2 px-3 py-1 text-sm hover:bg-accent-soft">
                  {meta[p]?.title ?? label(p)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {online && (
        <p className="text-center text-sm">
          <Link href="/" className="text-accent hover:underline">
            → חזרה לספרייה
          </Link>
        </p>
      )}
    </main>
  );
}
