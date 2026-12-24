"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { chavrutaStore, createRoom, ensureClientId, inviteUrl, ROOM_ONLINE_EVENT, ROOM_TOGGLE_EVENT } from "@/lib/chavruta";

/** כפתור פתיחת חדר — בכותרת מסך הלימוד */
export default function ChavrutaLauncher({ urlRef, segment }: { urlRef: string; segment: number }) {
  const local = chavrutaStore.use();
  const [asking, setAsking] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(1);
  useEffect(() => {
    const on = (e: Event) => setOnline((e as CustomEvent<number>).detail);
    window.addEventListener(ROOM_ONLINE_EVENT, on);
    return () => window.removeEventListener(ROOM_ONLINE_EVENT, on);
  }, []);
  if (local.roomId)
    return (
      <button type="button" onClick={() => window.dispatchEvent(new Event(ROOM_TOGGLE_EVENT))} className="press no-print inline-flex min-h-9 items-center gap-1 rounded-lg bg-accent-soft px-2 text-sm font-semibold text-accent" aria-label={`חדר החברותא, ${online} מחוברים`} data-room-badge>
        <Icon name="people" /> {online}
      </button>
    );

  const open = async () => {
    const n = (name || local.name).trim();
    if (!n) return setAsking(true);
    setBusy(true);
    setError(null);
    try {
      ensureClientId();
      chavrutaStore.set((s) => ({ ...s, name: n }));
      const id = await createRoom(urlRef, segment);
      chavrutaStore.set((s) => ({ ...s, roomId: id, follow: true }));
      setAsking(false);
      try {
        await navigator.clipboard.writeText(inviteUrl(id, urlRef));
      } catch {
        // אין הרשאת לוח — הקישור מוצג בחלונית
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="no-print relative">
      <button onClick={open} disabled={busy} className="press inline-flex items-center gap-1 min-h-9 rounded-lg px-2 text-sm text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-50" title="לימוד משותף עם חבר — מיקום משותף וצ׳אט" aria-label="פתיחת חדר חברותא">
        <Icon name="people" /> <span className="hidden 2xl:inline">{busy ? "פותח…" : "חברותא"}</span>
      </button>
      {asking && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            open();
          }}
          className="animate-pop absolute start-0 top-full z-40 mt-2 w-64 rounded-2xl border border-line bg-surface p-3 shadow-xl"
        >
          <label className="text-xs font-semibold text-muted" htmlFor="chv-name">
            איך לקרוא לך בחדר?
          </label>
          <input id="chv-name" autoFocus value={name} onChange={(e) => setName(e.target.value.slice(0, 30))} placeholder="שם או כינוי" className="mt-1 w-full rounded-lg border border-line bg-bg px-2 py-1.5 text-sm outline-none focus:border-accent" />
          <div className="mt-2 flex gap-2">
            <button type="submit" disabled={!name.trim() || busy} className="press flex-1 rounded-lg bg-accent py-1.5 text-xs font-bold text-bg disabled:opacity-40">
              פתיחת חדר
            </button>
            <button type="button" onClick={() => setAsking(false)} className="rounded-lg px-2 text-xs text-muted">
              ביטול
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-[var(--c-bavli)]">{error}</p>}
        </form>
      )}
      {!asking && error && <span className="ms-2 text-xs text-[var(--c-bavli)]">{error}</span>}
    </span>
  );
}
