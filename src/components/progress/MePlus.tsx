"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/ui/Icon";
import MiniCover from "@/components/ui/MiniCover";
import { bookmarksStore } from "@/lib/bookmarks";
import { CORPUS_LABELS, CORPUS_STYLE, findBook, type Corpus } from "@/lib/catalog";
import { countOf } from "@/lib/count";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { motionOk } from "@/lib/motion";
import { loadHistory, type LastPlace } from "@/lib/progress";
import { yearSummary } from "@/lib/progress-extras";
import { studyHref } from "@/lib/refs";
import { notesStore } from "@/lib/reader";
import { dueStars, markReviewed, starredStore } from "@/lib/study-extras";
import { dayKey, statsStore, type StudyStats } from "@/lib/stats";

export const nameStore = createLocalStore<string>("sefer:name", "", (raw) => (typeof raw === "string" ? raw : ""));
export const profileStore = createLocalStore<{ emblem: string; open: boolean }>("sefer:profile", { emblem: "tree", open: false }, (r) => {
  const x = (r ?? {}) as { emblem?: unknown; open?: unknown };
  return { emblem: typeof x.emblem === "string" ? x.emblem : "tree", open: x.open === true };
});
const Art = ({ svg, className = "" }: { svg?: string; className?: string }) => <svg viewBox="0 0 100 100" aria-hidden className={className} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: svg ?? "" }} />;

/** כרטיס הפרופיל: שם, סמל מצויר לבחירה, ומסך פתיחה אישי */
export function ProfileCard({ art }: { art: [string, string, string][] }) {
  const name = nameStore.use(), p = profileStore.use(), [edit, setEdit] = useState(false);
  const now = art.find((a) => a[0] === p.emblem) ?? art[0];
  return (
    <section className="pf-c" data-profile aria-label="כרטיס הפרופיל">
      <button type="button" className="pf-e" onClick={() => setEdit((v) => !v)} aria-expanded={edit} aria-label={`הסמל שלי: ${now[1]}. החלפה`}><Art svg={now[2]} /></button>
      <div className="min-w-0 flex-1">
        <input value={name} onChange={(e) => nameStore.set(e.target.value.slice(0, 40))} aria-label="השם שלי" placeholder="השם שלכם" className="pf-n" />
        <button type="button" onClick={() => setEdit((v) => !v)} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{edit ? "סגירה" : "בחירת סמל"}</button>
      </div>
      {edit && (
        <div className="basis-full">
          <div className="pf-g" role="radiogroup" aria-label="סמל">{art.map(([k, he, svg]) => <button key={k} type="button" role="radio" aria-checked={p.emblem === k} aria-label={he} title={he} onClick={() => profileStore.set((x) => ({ ...x, emblem: k }))}><Art svg={svg} /></button>)}</div>
          <label className="mt-3 flex min-h-11 items-center gap-2"><input type="checkbox" checked={p.open} onChange={(e) => profileStore.set((x) => ({ ...x, open: e.target.checked }))} data-open-toggle /> מסך פתיחה עם השם וההקדשה, פעם ביום בדף הבית</label>
        </div>
      )}
    </section>
  );
}

const opened = createLocalStore<string>("sefer:opened-on", "", (r) => (typeof r === "string" ? r : ""));
/** מסך הפתיחה האישי: פעם ביום, רק למי שהדליק */
export function PersonalOpen({ art }: { art: [string, string, string][] }) {
  const name = nameStore.use(), p = profileStore.use(), last = opened.use(), today = useClientValue(dayKey, ""), [gone, setGone] = useState(false);
  const show = !!today && p.open && last !== today && !gone;
  const close = () => { setGone(true); opened.set(dayKey()); };
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!show) return;
    ref.current?.focus();
    const on = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [show]);
  if (!show) return null;
  return createPortal(
    <div className="po" role="dialog" aria-modal="true" aria-label="פתיחה" data-personal-open>
      <Art svg={art.find((a) => a[0] === p.emblem)?.[2]} className="po-e" />
      <p className="po-n">{name ? `שלום, ${name}` : "ברוכים הבאים"}</p>
      <p className="po-d">הלימוד היום לזכרה של חיה רבקה בת שרה ואברהם<br />ולרפואת שמעון רפאל בן מילכה</p>
      <button ref={ref} type="button" onClick={close} className="btn btn-1">להתחיל</button>
    </div>, document.body);
}

/** שולחן הכתיבה: הספר הפתוח, המחברת והסימניות */
export function Desk() {
  const last = useClientValue<LastPlace[]>(loadHistory, []), marks = bookmarksStore.use(), notes = Object.values(notesStore.use()).filter((n) => n.note), note = [...notes].sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const l = last[0];
  return (
    <section className="dk" data-desk aria-label="שולחן הכתיבה שלי">
      <Link href={l ? studyHref((l.segment ?? 1) > 1 ? `${l.urlRef}.${l.segment}` : l.urlRef) : "/study/Genesis.1"} className="dk-b">
        <span className="dk-p"><b>{l?.heRef ?? "בראשית א׳"}</b><i>{l?.excerpt ?? "בראשית ברא אלהים את השמים ואת הארץ"}</i></span>
        <span className="dk-p"><b>{l ? "להמשיך מכאן" : "להתחיל כאן"}</b><i aria-hidden className="dk-ln" /></span>
      </Link>
      <Link href="/me/board" className="dk-n"><b>המחברת</b><span>{note ? note.note!.slice(0, 90) : "כאן יופיעו ההערות שתכתבו בזמן הלימוד."}</span><em>{notes.length ? countOf(notes.length, "הערות") : ""}</em></Link>
      <Link href="#bookmarks" className="dk-m">{(marks.length ? marks.slice(0, 4) : [{ key: "x", heRef: "סימניות" }]).map((m) => <span key={m.key}>{m.heRef}</span>)}</Link>
    </section>
  );
}

/** זמן הלימוד לפי תחום, בעיגול */
export function FieldRing({ stats }: { stats: StudyStats }) {
  const parts = useMemo(() => {
    const m = new Map<Corpus, number>();
    for (const [en, n] of Object.entries(stats.books ?? {})) { const c = findBook(en)?.corpus; if (c) m.set(c, (m.get(c) ?? 0) + n); }
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [stats]);
  const sum = parts.reduce((t, x) => t + x[1], 0);
  if (!sum) return null;
  const C = 2 * Math.PI * 40;
  return (
    <div className="fr" data-field-ring>
      <svg viewBox="0 0 100 100" role="img" aria-label={parts.map(([c, n]) => `${CORPUS_LABELS[c]} ${Math.round((n / sum) * 100)}%`).join(", ")}>
        {parts.map(([c, n], i) => { const off = parts.slice(0, i).reduce((t, x) => t + x[1], 0); return <circle key={c} cx="50" cy="50" r="40" fill="none" stroke={CORPUS_STYLE[c].color} strokeWidth="15" strokeDasharray={`${Math.max(0.5, (n / sum) * C - (parts.length > 1 ? 1.6 : 0))} ${C}`} strokeDashoffset={-(off / sum) * C} transform="rotate(-90 50 50)" />; })}
        <text x="50" y="50" textAnchor="middle" className="fr-n">{sum >= 60 ? Math.round(sum / 60) : sum}</text><text x="50" y="62" textAnchor="middle" className="fr-l">{sum >= 60 ? "שעות" : "דקות"}</text>
      </svg>
      <ul>{parts.map(([c, n]) => <li key={c}><i style={{ background: CORPUS_STYLE[c].color }} />{CORPUS_LABELS[c]}<b>{Math.round((n / sum) * 100)}%</b></li>)}</ul>
    </div>
  );
}

/** שעות הלימוד כגל רך */
export function HourWave({ hours, peak }: { hours: number[]; peak: number }) {
  const max = Math.max(...hours, 1), pts = hours.map((m, h): [number, number] => [(h / 23) * 460, 92 - (m / max) * 78]);
  const d = pts.reduce((s, [x, y], i) => (i ? `${s} C${(pts[i - 1][0] + x) / 2} ${pts[i - 1][1]} ${(pts[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`), "");
  return (
    <svg viewBox="0 0 460 100" className="hw" role="img" aria-label={`דקות לימוד לפי שעה. הכי הרבה בשעה ${peak}:00`} data-hours>
      <path d={`${d} L460 100 L0 100Z`} className="hw-b" /><path d={`${d} L460 100 L0 100Z`} className="hw-a" transform="translate(0 7)" /><path d={d} className="hw-l" /><circle cx={pts[peak][0]} cy={pts[peak][1]} r="5" className="hw-p" />
    </svg>
  );
}

/** החודש מול אותם ימים בחודש הקודם */
export function MonthVs({ stats }: { stats: StudyStats }) {
  const now = useClientValue(() => dayKey(), "");
  if (!now) return null;
  const [y, m, d] = now.split("-").map(Number), prev = dayKey(new Date(y, m - 2, 1)).slice(0, 7);
  const get = (ym: string) => { let min = 0, seg = 0; const days = new Set<string>(); for (const [src, k] of [[stats.minutes, 0], [stats.segments, 1]] as const) for (const [day, v] of Object.entries(src)) if (day.startsWith(ym) && Number(day.slice(8)) <= d && v) { if (k) seg += v; else min += v; days.add(day); } return [min, seg, days.size]; };
  const a = get(now.slice(0, 7)), b = get(prev);
  const L = ["דקות", "קטעים", "ימי לימוד"], he = (x: string) => new Date(`${x}-15T12:00`).toLocaleDateString("he-IL", { month: "long" });
  return (
    <div data-month-vs>
      <p className="text-muted">1 עד {d} ב{he(now.slice(0, 7))}, מול אותם ימים ב{he(prev)}.</p>
      <dl className="mv">{L.map((l, i) => { const mx = Math.max(a[i], b[i], 1); return (
        <div key={l}><dt>{l}</dt><dd><span><i style={{ width: `${(a[i] / mx) * 100}%` }} /></span><b>{a[i].toLocaleString("he")}</b><span><i data-old style={{ width: `${(b[i] / mx) * 100}%` }} /></span><b className="text-muted">{b[i].toLocaleString("he")}</b></dd></div>); })}</dl>
    </div>
  );
}

/** מסלול הרים עד הסיום: הדגל הוא היכן שאתם עומדים */
export function Peaks({ percent, eta, label }: { percent: number; eta: string; label: string }) {
  const R: [number, number][] = [[0, 96], [60, 84], [105, 58], [140, 72], [195, 44], [235, 60], [295, 24], [330, 38], [388, 8]];
  const f = (Math.min(100, percent) / 100) * 388;
  const i = Math.max(1, R.findIndex((q) => q[0] >= f)), [x0, y0] = R[i - 1], [x1, y1] = R[i], y = y0 + ((f - x0) / (x1 - x0)) * (y1 - y0);
  const line = R.map((q) => q.join(" ")).join("L");
  return (
    <svg viewBox="-6 -8 416 120" className="pkk" role="img" aria-label={`${label}: ${percent}% מן הדרך. הסיום הצפוי ${eta}`} data-peaks>
      <path d="M0 104 70 50 120 84 190 30 250 70 330 14 404 60V112H0Z" className="pkk-far" /><path d={`M${line}L404 20V112H0Z`} className="pkk-near" />
      <path d="M388 8l-14 15 8 -2 5 5 6-5 7 2z" className="pkk-snow" /><path d={`M${line}`} className="pkk-way" /><path d={`M${R.slice(0, i).map((q) => q.join(" ")).join("L")}L${f} ${y}`} className="pkk-done" />
      <path d={`M${f} ${y}V${y - 22}l13 5-13 5`} className="pkk-flag" /><circle cx="388" cy="8" r="4" className="pkk-top" />
      <text x="404" y="106" textAnchor="start" direction="rtl" transform="translate(0 0)" className="pkk-t">{eta}</text>
    </svg>
  );
}

/** חזרה בחפיסה: קלף אחר קלף */
export function ReviewDeck() {
  const all = starredStore.use(), now = useClientValue(() => Math.floor(Date.now() / 60_000) * 60_000, 0), due = now ? dueStars(all, now) : [], [flip, setFlip] = useState(false), [skip, setSkip] = useState<string[]>([]);
  const list = [...due.filter((s) => !skip.includes(s.key)), ...due.filter((s) => skip.includes(s.key))], s = list[0];
  if (!s) return null;
  return (
    <section className="rvd" data-review-deck aria-labelledby="rvd-h">
      <h2 id="rvd-h" className="font-serif text-2xl font-bold">חזרה: {list.length === 1 ? "קלף אחד" : `${list.length} קלפים`}</h2>
      <div className="rvd-s" data-n={Math.min(3, list.length)}>
        <button key={s.key} type="button" className="rvd-c" data-flip={flip || undefined} onClick={() => setFlip((v) => !v)} aria-label={flip ? "להסתיר" : `מה כתוב ב${s.heRef}, ${s.label}? הצגה`}>
          <span className="rvd-f"><MiniCover urlRef={s.urlRef} className="!w-16" /><b>{s.heRef}</b><i>{s.label}</i></span><span className="rvd-f rvd-k">{s.excerpt}</span>
        </button>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-1" onClick={() => { markReviewed(s.key); setFlip(false); }}>זכרתי</button>
        <button type="button" className="btn btn-2" onClick={() => { setSkip((l) => [...l.filter((x) => x !== s.key), s.key]); setFlip(false); }}>עוד פעם</button>
        <Link href={studyHref(s.key)} className="btn btn-3">לפתוח במקור</Link>
      </div>
    </section>
  );
}

const SLIDES = ["sunrise-scroll", "path", "beit-midrash", "tzfat", "library", "harvest"];
/** סיכום השנה בתמונות שמתחלפות */
export function YearReel() {
  const stats = statsStore.use(), year = useClientValue(() => new Date().getFullYear(), 0), [at, setAt] = useState(-1), [hold, setHold] = useState(false);
  const y = useMemo(() => (year ? yearSummary(stats, year) : null), [stats, year]);
  const top = useMemo(() => Object.entries(stats.books ?? {}).sort((a, b) => b[1] - a[1])[0], [stats]);
  const S = !y ? [] : ([
    [`השנה שלכם, ${year}`, "כך היא נראתה בלימוד"], [y.days ? countOf(y.days, "ימים") : "", "ישבתם ללמוד"], [y.minutes ? (y.minutes >= 60 ? countOf(Math.round(y.minutes / 60), "שעות") : countOf(y.minutes, "דקות")) : "", "עם הספרים"],
    [top ? (findBook(top[0])?.he ?? "") : "", "הספר שליווה אתכם הכי הרבה"], [y.completed ? countOf(y.completed, "פרקים") : "", "שסיימתם עד הסוף"], [y.longestStreak > 1 ? countOf(y.longestStreak, "ימים") : "", "ברצף אחד, בלי הפסקה"], ["חזק חזק ונתחזק", "ממשיכים מכאן"],
  ] as [string, string][]).filter((x) => x[0]);
  const on = at >= 0, n = S.length;
  useEffect(() => {
    if (!on || hold || !motionOk()) return;
    const t = setTimeout(() => setAt((i) => (i + 1 < n ? i + 1 : i)), 4200);
    return () => clearTimeout(t);
  }, [at, on, hold, n]);
  useEffect(() => {
    if (!on) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setAt(-1); else if (e.key === "ArrowLeft" || e.key === " ") { e.preventDefault(); setAt((i) => Math.min(n - 1, i + 1)); } else if (e.key === "ArrowRight") setAt((i) => Math.max(0, i - 1)); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [on, n]);
  if (!y?.days) return null;
  return (
    <>
      <button type="button" className="btn btn-2" onClick={() => setAt(0)} data-year-reel><Icon name="image" /> השנה שלי בתמונות</button>
      {on && createPortal(
        <div className="yr" role="dialog" aria-modal="true" aria-label="השנה שלי בתמונות" data-slide={at} onPointerDown={() => setHold(true)} onPointerUp={() => setHold(false)} onPointerCancel={() => setHold(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={at} src={`/scenes/${SLIDES[at % SLIDES.length]}.webp`} alt="" className="yr-i" />
          <div className="yr-p" aria-hidden>{S.map((_, i) => <i key={i} data-s={i < at ? "done" : i === at ? "now" : undefined} data-hold={hold || undefined} />)}</div>
          <div key={`t${at}`} className="yr-t" aria-live="polite"><b>{S[at][0]}</b><span>{S[at][1]}</span></div>
          <div className="yr-n"><button type="button" disabled={!at} onClick={() => setAt(at - 1)} className="btn btn-2">הקודם</button><button type="button" onClick={() => setAt(at + 1 < n ? at + 1 : -1)} className="btn btn-1" autoFocus>{at + 1 < n ? "הבא" : "סיום"}</button></div>
          <button type="button" onClick={() => setAt(-1)} aria-label="סגירה" className="yr-x">✕</button>
        </div>, document.body)}
    </>
  );
}

const boardStore = createLocalStore<Record<string, [number, number]>>("sefer:board", {}, (r) => (r && typeof r === "object" && !Array.isArray(r) ? (r as Record<string, [number, number]>) : {}));
const PAPER = ["#ffe98a", "#ffc9b0", "#c9e8b4", "#bfe0f2", "#e6d0f0"];
/** לוח: ההערות כפתקים, והפסוקים שסומנו בכוכב */
export function Board() {
  const notes = Object.values(notesStore.use()).filter((n) => n.note).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 40);
  const stars = Object.values(starredStore.use()).sort((a, b) => b.at - a.at).slice(0, 40), pos = boardStore.use();
  const [tab, setTab] = useState<0 | 1>(0), ref = useRef<HTMLDivElement>(null), [W, setW] = useState(0);
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(e.contentRect.width)); if (ref.current) o.observe(ref.current); return () => o.disconnect(); }, []);
  const items = tab ? stars.map((s) => ({ id: `s:${s.key}`, href: studyHref(s.key), at: `${s.heRef}, ${s.label}`, text: s.excerpt, u: s.urlRef })) : notes.map((n) => ({ id: `n:${n.ref}`, href: studyHref(`${n.urlRef}.${n.segment}`), at: n.heRef, text: n.note!, u: "" }));
  const cw = W < 600 ? 150 : 210, ch = W < 600 ? 170 : 200, cols = Math.max(1, Math.floor((W || 900) / (cw + 14)));
  const place = (id: string, i: number): [number, number] => { const p = pos[id]; return p ? [Math.min(p[0], Math.max(0, W - cw)), p[1]] : [(i % cols) * (cw + 14) + 6, Math.floor(i / cols) * (ch + 18) + 14]; };
  const H = Math.max(460, ...items.map((x, i) => place(x.id, i)[1] + ch + 40));
  const grab = (e: React.PointerEvent<HTMLElement>, id: string, i: number) => {
    if ((e.target as HTMLElement).closest("a")) return;
    const el = e.currentTarget, [x, y] = place(id, i), sx = e.clientX, sy = e.clientY; el.setPointerCapture(e.pointerId); el.dataset.up = "";
    let q: [number, number] = [x, y];
    const mv = (v: PointerEvent) => { q = [Math.max(0, Math.min(W - cw, x + v.clientX - sx)), Math.max(0, y + v.clientY - sy)]; el.style.left = `${q[0]}px`; el.style.top = `${q[1]}px`; };
    const up = () => { el.removeEventListener("pointermove", mv); delete el.dataset.up; if (q[0] !== x || q[1] !== y) boardStore.set((b) => ({ ...b, [id]: q })); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up, { once: true }); el.addEventListener("pointercancel", up, { once: true });
  };
  const key = (e: React.KeyboardEvent, id: string, i: number) => {
    const d = ({ ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] } as Record<string, number[]>)[e.key];
    if (!d || e.target !== e.currentTarget) return;
    e.preventDefault(); const [x, y] = place(id, i); boardStore.set((b) => ({ ...b, [id]: [Math.max(0, Math.min(W - cw, x + d[0])), Math.max(0, y + d[1])] }));
  };
  return (
    <div data-board>
      <div className="flex flex-wrap items-center gap-3">
        {(["הפתקים שלי", "פסוקים שאהבתי"] as const).map((t, i) => <button key={t} type="button" aria-pressed={tab === i} onClick={() => setTab(i as 0 | 1)} className={`btn ${tab === i ? "btn-1" : "btn-2"}`}>{t}</button>)}
        {items.some((x) => pos[x.id]) && <button type="button" className="btn btn-3" onClick={() => boardStore.set((b) => Object.fromEntries(Object.entries(b).filter(([k]) => !items.some((x) => x.id === k))))}>סידור מחדש</button>}
      </div>
      <div ref={ref} className={`bd ${tab ? "bd-v" : ""}`} dir="ltr" style={{ height: items.length ? H : 320 }}>
        {!items.length && <p dir="rtl" className="bd-0">{tab ? "במסך הלימוד לוחצים על הכוכב שליד פסוק, והוא יופיע כאן." : "במסך הלימוד כותבים הערה ליד קטע, והיא תהפוך כאן לפתק."} <Link href="/study/Genesis.1" className="underline">לבראשית א׳</Link></p>}
        {W > 0 && items.map((x, i) => { const [l, t] = place(x.id, i); return (
          <article key={x.id} dir="rtl" tabIndex={0} aria-label={`${x.at}. גוררים, או מזיזים בחיצים`} onPointerDown={(e) => grab(e, x.id, i)} onKeyDown={(e) => key(e, x.id, i)} className="nt" style={{ left: l, top: t, width: cw, minHeight: ch, ["--p" as string]: tab ? "#f6e9c9" : PAPER[i % PAPER.length], ["--r" as string]: `${((i * 37) % 7) - 3}deg` }}>
            {x.u && <MiniCover urlRef={x.u} className="!w-9 float-end ms-2" />}
            <p>{x.text}</p><Link href={x.href}>{x.at}</Link>
          </article>); })}
      </div>
    </div>
  );
}

const TRAILS: { t: string; c: string; b: string[] }[] = [
  { t: "להתחיל מההתחלה", c: "#d9a441", b: ["Genesis", "Exodus", "Joshua", "Ruth", "Pirkei Avot"] },
  { t: "חיי הבית והיום", c: "#6f9a4d", b: ["Pirkei Avot", "Mishnah Berakhot", "Berakhot", "Shulchan Arukh, Orach Chayim"] },
  { t: "שבת ומועד", c: "#5b8fb9", b: ["Exodus", "Mishnah Shabbat", "Shabbat", "Esther", "Megillah"] },
  { t: "מידות ולב", c: "#c4513f", b: ["Proverbs", "Pirkei Avot", "Mesillat Yesharim", "Orchot Tzadikim"] },
  { t: "מלכים ונביאים", c: "#8d6bb0", b: ["Joshua", "Judges", "I Samuel", "II Samuel", "I Kings", "Isaiah"] },
];
/** מפת שבילים: כל שביל עובר בין ספרים, והתחנות שלמדתם בהן צבועות */
export function TrailMap() {
  const refs = statsStore.use().refs, [on, setOn] = useState(0);
  const seen = useMemo(() => { const m = new Map<string, number>(); for (const u of Object.keys(refs)) { const b = u.split(".")[0].replace(/_/g, " "); m.set(b, (m.get(b) ?? 0) + 1); } return m; }, [refs]);
  const T = TRAILS.map((t) => ({ ...t, b: t.b.flatMap((b) => { const k = findBook(b); return k ? [k] : []; }) })), cur = T[on];
  const P = cur.b.map((_, i): [number, number] => [880 - (i * 760) / Math.max(1, cur.b.length - 1), 300 + Math.sin(i * 1.9 + on) * 105 - i * 14]);
  const way = P.reduce((s, [x, y], i) => (i ? `${s} C${P[i - 1][0] - 80} ${P[i - 1][1]} ${x + 80} ${y} ${x} ${y}` : `M${x} ${y}`), "");
  return (
    <div data-trails>
      <div className="flex flex-wrap gap-2" role="group" aria-label="בחירת שביל">{T.map((t, i) => <button key={t.t} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`btn ${on === i ? "btn-1" : "btn-2"}`}>{t.t}</button>)}</div>
      <svg viewBox="0 0 1000 460" className="trm" aria-hidden>
        <rect width="1000" height="460" fill="#e9dcb4" /><path d="M0 120Q160 40 320 110T660 90 1000 120V0H0Z" fill="#bcd9ea" /><path d="M0 190 130 80 250 180 400 70 560 190 700 100 860 200 1000 120V260H0Z" fill="#b9ad84" /><path d="M0 250Q250 180 500 240T1000 220V460H0Z" fill="#c9cf8f" /><path d="M0 340Q300 270 620 340T1000 310V460H0Z" fill="#aebd74" />
        {[[70, 400], [230, 420], [520, 425], [760, 415], [940, 400], [400, 250], [640, 265]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}v-20`} stroke="#6b4a2a" strokeWidth="5" /><circle cx={x} cy={y - 32} r="18" fill="#6f8c42" /></g>)}
        <path d={way} fill="none" stroke="#fff8e2" strokeWidth="22" strokeLinecap="round" /><path key={on} d={way} pathLength={1} fill="none" stroke={cur.c} strokeWidth="7" strokeLinecap="round" className="trm-w" />
        {P.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="25" fill={seen.get(cur.b[i].en) ? cur.c : "#fffdf3"} stroke={cur.c} strokeWidth="6" /><text x={x} y={y + 9} textAnchor="middle" fontSize="25" fontWeight="800" fill={seen.get(cur.b[i].en) ? "#fff" : "#33270f"}>{i + 1}</text></g>)}
      </svg>
      <ol className="trl">{cur.b.map((b, i) => { const n = seen.get(b.en) ?? 0; return <li key={b.en}><Link href={`/book/${b.en.replace(/ /g, "_")}`}><MiniCover urlRef={`${b.en.replace(/ /g, "_")}.${b.corpus === "BAVLI" ? (b.firstDaf ?? "2a") : 1}`} /><b>{i + 1}. {b.he}</b><span>{n ? `פתחתם ${countOf(n, b.corpus === "BAVLI" ? "עמודים" : "פרקים")}` : "עוד לא התחלתם"}</span></Link></li>; })}</ol>
    </div>
  );
}

/** רגע הסיום: הכריכה עולה ומצטרפת למדף הזהב */
export function GoldShelf({ now, others }: { now: { src: string; he: string }; others: { src: string; he: string }[] }) {
  return (
    <div className="gs" data-gold-shelf aria-label={`מדף הסיומים: ${[now, ...others].map((x) => x.he).join(", ")}`} role="img">
      <div className="gs-r">{[...others.slice(0, 6), now].map((x, i, l) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={x.he} src={x.src} alt="" data-new={i === l.length - 1 || undefined} />
      ))}</div><i /><span className="gs-g" />
    </div>
  );
}
