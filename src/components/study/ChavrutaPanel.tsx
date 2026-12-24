"use client";

import { isSignal, LEAD_OFF, LEAD_ON, markText, roomSignals, titleText } from "@/lib/room-signals";
import { HIGHLIGHT_COLORS } from "@/lib/reader";
import { QrButton } from "@/components/ui/QrCode";
import { grantText, HAND_DOWN, HAND_UP, handQueue } from "@/lib/reading-tools";

// לימוד בחברותא: חדר משותף — מיקום משותף בטקסט (אפשר לעקוב אוטומטית), צ׳אט עם הפניה לקטע, ורשימת מחוברים.
// הסנכרון בסקירה כל ~2.5 שניות (10 שניות כשהלשונית מוסתרת).

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { chavrutaStore, createRoom, ensureClientId, inviteUrl, roomAction, type RoomMessage, type RoomState } from "@/lib/chavruta";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { avatarColor } from "@/components/fun/Avatar";

const REACTIONS = ["👍", "🙏", "🤔", "💡", "❤️", "😂"];

interface Props {
  urlRef: string;
  segment: number;
  segmentLabel: (n: number) => string;
  /** הגעה לדף דרך קישור הזמנה (?room=) — מצטרפים למיקום של החדר במקום לדרוס אותו */
  joining: boolean;
  onRemoteSegment: (n: number) => void;
  className?: string;
}

const POLL_MS = 2500;
const HIDDEN_POLL_MS = 10_000;

/** כפתור פתיחת חדר — בכותרת מסך הלימוד */
export function ChavrutaLauncher({ urlRef, segment }: { urlRef: string; segment: number }) {
  const local = chavrutaStore.use();
  const [asking, setAsking] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (local.roomId) return null;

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
      <button onClick={open} disabled={busy} className="press inline-flex items-center gap-1 rounded-full border-2 border-line px-3 py-1 text-xs font-semibold transition hover:border-accent hover:text-accent disabled:opacity-50" title="לימוד משותף עם חבר — מיקום משותף וצ׳אט" aria-label="פתיחת חדר חברותא">
        🤝 <span className="hidden sm:inline">{busy ? "פותח…" : "חברותא"}</span>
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
          <input id="chv-name" autoFocus value={name} onChange={(e) => setName(e.target.value.slice(0, 30))} placeholder="שם או כינוי" className="mt-1 w-full rounded-lg border-2 border-line bg-bg px-2 py-1.5 text-sm outline-none focus:border-accent" />
          <div className="mt-2 flex gap-2">
            <button type="submit" disabled={!name.trim() || busy} className="press flex-1 rounded-full bg-accent py-1.5 text-xs font-bold text-bg disabled:opacity-40">
              פתיחת חדר
            </button>
            <button type="button" onClick={() => setAsking(false)} className="rounded-full px-2 text-xs text-muted">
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

export default function ChavrutaPanel({ urlRef, segment, segmentLabel, joining, onRemoteSegment, className = "" }: Props) {
  const router = useRouter();
  const local = chavrutaStore.use();
  const roomId = local.roomId;
  const [room, setRoom] = useState<RoomState | null>(null);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [online, setOnline] = useState<{ id: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [seenCount, setSeenCount] = useState(0);
  const [draft, setDraft] = useState("");
  const [nameDraft, setNameDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const afterRef = useRef(0);
  const appliedRef = useRef(0);
  /** קטע שהגיע מהחברותא — לא משדרים אותו בחזרה */
  const echoRef = useRef<number | null>(null);
  const readyRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ urlRef, segment, follow: local.follow, onRemoteSegment, joining });
  const signals = roomSignals(messages, urlRef);
  // מוביל שיצא בלי לסיים לא נועל את החדר
  const ledByOther = !!signals.leader && signals.leader !== local.name && online.some((o) => o.name === signals.leader);
  latest.current = { urlRef, segment, follow: local.follow || ledByOther, onRemoteSegment, joining };
  const ledRef = useRef(false);
  ledRef.current = ledByOther;

  const hasName = !!local.name;

  // ---------- סקירה ----------
  useEffect(() => {
    if (!roomId || !hasName) return;
    const clientId = ensureClientId();
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    readyRef.current = false;
    afterRef.current = 0;
    appliedRef.current = 0;
    setMessages([]);
    setRoom(null);
    setError(null);

    const apply = (r: RoomState, first: boolean, led: boolean) => {
      const cur = latest.current;
      const fromMe = r.movedBy?.startsWith(`${clientId}:`);
      if (first) {
        appliedRef.current = r.updatedAt;
        if (cur.joining || led) {
          // מצטרפים: הולכים למקום של החדר
          if (r.urlRef !== cur.urlRef) router.push(`${studyHref(r.segment > 1 ? `${r.urlRef}.${r.segment}` : r.urlRef)}?room=${r.id}`);
          else if (r.segment !== cur.segment) {
            echoRef.current = r.segment;
            cur.onRemoteSegment(r.segment);
          }
        } else if (r.urlRef !== cur.urlRef || r.segment !== cur.segment) {
          // עברתי דף בעצמי — מעדכנים את החדר
          roomAction(r.id, { action: "move", urlRef: cur.urlRef, segment: cur.segment }).catch(() => undefined);
        }
        return;
      }
      if (fromMe || r.updatedAt <= appliedRef.current) return;
      appliedRef.current = r.updatedAt;
      if (!cur.follow) return;
      if (r.urlRef !== cur.urlRef) router.push(`${studyHref(r.segment > 1 ? `${r.urlRef}.${r.segment}` : r.urlRef)}?room=${r.id}`);
      else if (r.segment !== cur.segment) {
        echoRef.current = r.segment;
        cur.onRemoteSegment(r.segment);
      }
    };

    const tick = async () => {
      try {
        const qs = new URLSearchParams({ after: String(afterRef.current), me: clientId, name: chavrutaStore.get().name });
        const res = await fetch(`/api/chavruta/${roomId}?${qs}`, { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (stopped) return;
        if (res.status === 404) {
          setError(data.error ?? "החדר לא נמצא");
          return; // לא ממשיכים לסקור חדר שאינו קיים
        }
        if (!res.ok) throw new Error(data.error ?? `שגיאה ${res.status}`);
        setError(null);
        const first = !readyRef.current;
        readyRef.current = true;
        setRoom(data.room);
        // הודעות מערכת (מקומיות): מי הצטרף ומי יצא — לפי שינוי ברשימת המחוברים
        const nextOnline: { id: string; name: string }[] = data.online ?? [];
        setOnline((prev) => {
          if (!first) {
            const sys = (text: string) => ({ id: `sys-${Date.now()}-${Math.random()}`, name: "⭐", text, segment: null, urlRef: null, at: Date.now() }) as RoomMessage;
            const joined = nextOnline.filter((o) => o.id !== clientId && !prev.some((p) => p.id === o.id)).map((o) => sys(`👋 ${o.name} הצטרף/ה לחדר`));
            const left = prev.filter((o) => o.id !== clientId && !nextOnline.some((p) => p.id === o.id)).map((o) => sys(`🚪 ${o.name} יצא/ה`));
            if (joined.length || left.length) setMessages((m) => [...m, ...joined, ...left].slice(-400));
          }
          return nextOnline;
        });
        if (data.messages?.length) {
          afterRef.current = data.messages[data.messages.length - 1].at;
          setMessages((m) => [...m, ...data.messages].slice(-400));
        }
        const leader = first ? roomSignals(data.messages ?? [], "").leader : null;
        apply(data.room, first, !!leader && leader !== chavrutaStore.get().name && nextOnline.some((o) => o.name === leader));
      } catch (e) {
        if (!stopped) setError(`החיבור לחדר נקטע (${(e as Error).message}) — מנסים שוב…`);
      }
      if (!stopped) timer = setTimeout(tick, document.visibilityState === "visible" ? POLL_MS : HIDDEN_POLL_MS);
    };
    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [roomId, hasName, router]);

  // ---------- שידור המיקום שלי ----------
  useEffect(() => {
    if (!roomId || !readyRef.current) return;
    if (echoRef.current === segment) {
      echoRef.current = null;
      return;
    }
    if (ledRef.current) return; // יש מוביל: רק הוא מזיז את החדר
    const t = setTimeout(() => {
      roomAction(roomId, { action: "move", urlRef, segment }).catch(() => undefined);
    }, 400);
    return () => clearTimeout(t);
  }, [roomId, urlRef, segment]);

  // גלילה להודעה האחרונה
  useEffect(() => {
    if (expanded) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
      setSeenCount(messages.length);
    }
  }, [messages.length, expanded]);

  if (!roomId) return null;

  const leave = () => {
    chavrutaStore.set((s) => ({ ...s, roomId: null }));
    const url = new URL(window.location.href);
    url.searchParams.delete("room");
    window.history.replaceState(null, "", url);
  };

  const say = async (text: string) => {
    const res = await roomAction(roomId, { action: "say", text, segment, urlRef }).catch(() => null);
    if (!res?.ok) setError("ההודעה לא נשלחה — נסו שוב");
  };
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const res = await roomAction(roomId, { action: "say", text, segment, urlRef }).catch(() => null);
    if (!res?.ok) {
      setDraft(text);
      setError("ההודעה לא נשלחה — נסו שוב");
    }
  };

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl(roomId, urlRef));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("העתיקו את הקישור:", inviteUrl(roomId, urlRef));
    }
  };

  const unread = Math.max(0, messages.length - seenCount);
  const hands = handQueue(messages);
  const myHand = hands.some((h) => h.name === local.name);
  const partners = online.filter((o) => o.id !== local.clientId);
  const partnerAway = room && room.urlRef !== urlRef && !local.follow;

  const shell = `no-print fixed z-40 ${className}`;

  if (!hasName) {
    return (
      <form
        className={`${shell} animate-pop w-72 rounded-3xl border-2 border-accent bg-surface p-4 shadow-2xl`}
        onSubmit={(e) => {
          e.preventDefault();
          if (nameDraft.trim()) {
            ensureClientId();
            chavrutaStore.set((s) => ({ ...s, name: nameDraft.trim() }));
          }
        }}
      >
        <p className="font-serif text-lg font-bold">🤝 הוזמנת ללמוד בחברותא</p>
        <label htmlFor="chv-join" className="mt-1 block text-xs text-muted">
          איך לקרוא לך בחדר?
        </label>
        <input id="chv-join" autoFocus value={nameDraft} onChange={(e) => setNameDraft(e.target.value.slice(0, 30))} className="mt-1 w-full rounded-lg border-2 border-line bg-bg px-2 py-1.5 text-sm outline-none focus:border-accent" />
        <div className="mt-2 flex gap-2">
          <button type="submit" disabled={!nameDraft.trim()} className="press flex-1 rounded-full bg-accent py-1.5 text-sm font-bold text-bg disabled:opacity-40">
            הצטרפות
          </button>
          <button type="button" onClick={leave} className="px-2 text-xs text-muted">
            לא עכשיו
          </button>
        </div>
      </form>
    );
  }

  if (!expanded) {
    return (
      <button onClick={() => setExpanded(true)} className={`${shell} press animate-pop flex items-center gap-2 rounded-full bg-gradient-to-l from-mishnah to-tanakh px-4 py-2 text-sm font-bold text-white shadow-xl`}>
        🤝 חברותא
        <span className="rounded-full bg-white/25 px-2 text-xs">{partners.length + 1} מחוברים</span>
        {unread > 0 && <span className="animate-bounce-soft rounded-full bg-white px-2 text-xs text-[var(--c-bavli)]">{unread} חדשות</span>}
      </button>
    );
  }

  return (
    <section aria-label="חדר חברותא" className={`${shell} animate-pop flex max-h-[min(32rem,70vh)] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border-2 border-[var(--c-mishnah)] bg-surface shadow-2xl`}>
      <header className="flex items-center justify-between gap-2 bg-gradient-to-l from-mishnah to-tanakh px-4 py-2 text-white">
        <div>
          <p className="font-bold" data-room-title>🤝 {signals.title ?? "חברותא"}</p>
          <p className="text-[11px] opacity-90">
            {[local.name + " (את/ה)", ...partners.map((p) => p.name)].map((n, i) => (
              <span key={i}>
                {i > 0 && " · "}
                <span aria-hidden className="me-0.5 inline-block h-2 w-2 rounded-full border border-white/70 align-middle" style={{ background: avatarColor(i === 0 ? local.name : n) }} />
                {n}
              </span>
            ))}
            {partners.length === 0 && " — ממתינים לחברותא…"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setExpanded(false)} aria-label="מזעור" className="rounded-full px-2 py-0.5 hover:bg-white/20">
            ▁
          </button>
          <button onClick={() => confirm("לצאת מהחדר? אפשר לחזור דרך קישור ההזמנה.") && leave()} aria-label="יציאה מהחדר" className="rounded-full px-2 py-0.5 hover:bg-white/20">
            ✕
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 text-xs">
        <button onClick={copyInvite} className="press rounded-full border border-line px-2.5 py-1 font-semibold hover:border-accent">
          {copied ? "✓ הועתק" : "🔗 קישור הזמנה"}
        </button>
        <label className="flex cursor-pointer items-center gap-1 text-muted">
          <input type="checkbox" checked={local.follow} onChange={(e) => chavrutaStore.set((s) => ({ ...s, follow: e.target.checked }))} className="accent-[var(--color-accent)]" />
          לעקוב אחרי החברותא
        </label>
        <QrButton value={() => inviteUrl(roomId, urlRef)} title="קישור ההזמנה לחדר" className="press rounded-full border border-line px-2.5 py-1 font-semibold hover:border-accent" />
        <button
          type="button"
          className="press rounded-full border border-line px-2.5 py-1 font-semibold hover:border-accent"
          onClick={() => {
            const t = window.prompt("שם לחדר (חדר עם שם נשמר חצי שנה מהשימוש האחרון):", signals.title ?? "")?.trim();
            if (t) void say(titleText(t));
          }}
          data-room-name
        >
          🏷️ שם
        </button>
        {ledByOther ? (
          <span role="status" className="font-semibold" data-led>
            🎓 {signals.leader} מוביל/ה — המסך שלך עוקב
          </span>
        ) : (
          <button type="button" className="press rounded-full border border-line px-2.5 py-1 font-semibold hover:border-accent aria-pressed:bg-accent aria-pressed:text-bg" aria-pressed={signals.leader === local.name} onClick={() => void say(signals.leader === local.name ? LEAD_OFF : LEAD_ON)} title="מצב מורה: כל מי שבחדר עוקב אחריך" data-lead>
            🎓 {signals.leader === local.name ? "סיום ההובלה" : "להוביל"}
          </button>
        )}
        <span className="flex items-center gap-1" role="group" aria-label={`הדגשה משותפת לקטע ${segmentLabel(segment)}`} data-shared-marks>
          <span aria-hidden>🖍️</span>
          {HIGHLIGHT_COLORS.slice(0, 5).map((c) => {
            const on = signals.marks.get(segment) === c.id;
            return <button key={c.id} type="button" aria-pressed={on} aria-label={`הדגשה משותפת ב${c.label}`} onClick={() => void say(markText(on ? null : c.id))} className={`h-5 w-5 rounded-full border-2 ${on ? "border-ink" : "border-line"}`} style={{ background: c.css }} />;
          })}
        </span>
      </div>
      {signals.marks.size > 0 && (
        <style data-shared-marks-css>
          {[...signals.marks].map(([n, c]) => `[data-study-scroll] [data-seg="${n}"],main [data-seg="${n}"]{background:${HIGHLIGHT_COLORS.find((x) => x.id === c)!.css} !important}`).join("")}
        </style>
      )}

      {error && <p className="bg-[color-mix(in_oklab,var(--c-bavli)_12%,transparent)] px-3 py-1.5 text-xs text-[var(--c-bavli)]">{error}</p>}
      {partnerAway && room && (
        <button onClick={() => router.push(`${studyHref(`${room.urlRef}.${room.segment}`)}?room=${room.id}`)} className="bg-accent-soft px-3 py-1.5 text-start text-xs font-semibold">
          החברותא ב{heRefFromUrl(room.urlRef)} — לעבור לשם ←
        </button>
      )}

      <div ref={listRef} className="scrollbar-thin min-h-24 flex-1 space-y-2 overflow-y-auto px-3 py-2" aria-live="polite">
        {messages.length === 0 && <p className="py-4 text-center text-xs text-muted">{room ? "עוד אין הודעות. שאלה על הקטע? כתבו כאן 👇" : "מתחברים…"}</p>}
        {messages.map((m) => {
          const system = m.name === "⭐";
          const mine = m.name === local.name;
          if (system || m.text === HAND_UP || m.text === HAND_DOWN || m.text.startsWith("🎤 רשות הדיבור ל: ") || isSignal(m.text))
            return (
              <p key={m.id} className="text-center text-[11px] text-muted" data-hand-event={system ? undefined : true}>
                {system ? m.text : `${m.name}: ${m.text}`}
              </p>
            );
          return (
            <div key={m.id} className={`flex flex-col ${mine ? "items-start" : "items-end"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-1.5 ${/^\p{Extended_Pictographic}+$/u.test(m.text) ? "text-2xl" : "text-sm"} ${mine ? "rounded-ss-sm bg-accent-soft" : "rounded-se-sm bg-surface-2"}`}
                style={mine ? undefined : { borderInlineEnd: `3px solid ${avatarColor(m.name)}` }}
              >
                {!mine && (
                  <p className="text-[11px] font-bold" style={{ color: `color-mix(in oklab, ${avatarColor(m.name)} 70%, var(--ink))` }} data-chat-name>
                    <span aria-hidden className="me-1 inline-block h-2 w-2 rounded-full align-middle" style={{ background: avatarColor(m.name) }} />
                    {m.name}
                  </p>
                )}
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
              </div>
              <span className="mt-0.5 flex gap-1.5 text-[10px] text-muted">
                {new Date(m.at).toLocaleTimeString("he", { hour: "2-digit", minute: "2-digit" })}
                {m.segment && m.urlRef === urlRef && (
                  <button onClick={() => onRemoteSegment(m.segment!)} className="font-semibold text-accent hover:underline">
                    קטע {segmentLabel(m.segment)}
                  </button>
                )}
                {m.segment && m.urlRef && m.urlRef !== urlRef && (
                  <button onClick={() => router.push(`${studyHref(`${m.urlRef}.${m.segment}`)}?room=${roomId}`)} className="font-semibold text-accent hover:underline">
                    {heRefFromUrl(m.urlRef)}
                  </button>
                )}
              </span>
            </div>
          );
        })}
      </div>

      {hands.length > 0 && (
        <div className="border-t border-line bg-accent-soft/60 px-3 py-1.5 text-xs" role="status" data-hand-queue>
          <b>✋ מבקשים רשות דיבור:</b>{" "}
          {hands.map((h, i) => (
            <span key={h.name} className="me-2 inline-flex items-center gap-1">
              {i + 1}. {h.name === local.name ? "את/ה" : h.name}
              {h.name !== local.name && (
                <button type="button" onClick={() => void say(grantText(h.name))} className="rounded-full bg-accent px-1.5 font-semibold text-bg" data-hand-grant>
                  🎤 רשות
                </button>
              )}
            </span>
          ))}
        </div>
      )}
      <div className="flex justify-center gap-1 border-t border-line px-2 pt-1.5" role="group" aria-label="תגובה מהירה" data-chat-reactions>
        <button type="button" onClick={() => void say(myHand ? HAND_DOWN : HAND_UP)} disabled={!room} aria-pressed={myHand} aria-label={myHand ? "הורדת היד" : "הרמת יד — בקשת רשות דיבור"} className={`press rounded-full px-2 text-sm disabled:opacity-40 ${myHand ? "bg-accent font-bold text-bg" : "hover:bg-surface-2"}`} data-raise-hand>
          ✋{myHand ? " הורדה" : " יד"}
        </button>
        {REACTIONS.map((e) => (
          <button key={e} type="button" onClick={() => void say(e)} disabled={!room} aria-label={`שליחת ${e}`} className="press rounded-full px-1.5 text-lg transition hover:scale-125 disabled:opacity-40">
            {e}
          </button>
        ))}
      </div>
      <form onSubmit={send} className="flex gap-2 p-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 600))} placeholder={`הודעה (על קטע ${segmentLabel(segment)})`} aria-label="הודעה לחברותא" className="min-w-0 flex-1 rounded-full border-2 border-line bg-bg px-3 py-1.5 text-sm outline-none focus:border-accent" />
        <button type="submit" disabled={!draft.trim()} className="press rounded-full bg-accent px-3 text-sm font-bold text-bg disabled:opacity-40">
          שליחה
        </button>
      </form>
    </section>
  );
}
