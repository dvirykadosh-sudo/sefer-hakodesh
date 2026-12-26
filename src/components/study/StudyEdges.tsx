"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bookUnits, type Book } from "@/lib/catalog";
import { createLocalStore } from "@/lib/local-store";
import { sectionLabelHe, studyHref } from "@/lib/refs";
import { settingsStore } from "@/lib/reader";

/** גלגל דק של פרקים בקצה המסך */
export function ChapterWheel({ book, current, href }: { book: Book; current: string; href: (r: string) => string }) {
  const units = bookUnits(book), i = units.indexOf(current), ref = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false);
  useEffect(() => { const el = ref.current, a = el?.querySelector<HTMLElement>("[aria-current]"); if (el && a) el.scrollTop = a.offsetTop - el.clientHeight / 2 + a.offsetHeight / 2; }, [i, open]);
  if (i < 0 || units.length < 3) return null;
  return (
    <nav className="cw no-print" aria-label="גלגל הפרקים" data-open={open ? "" : undefined} data-chapter-wheel>
      <button type="button" className="cw-t" aria-expanded={open} aria-label="גלגל הפרקים" onClick={() => setOpen((x) => !x)}><i /><i /><i /></button>
      <div ref={ref} className="cw-l">{units.map((u, j) => Math.abs(j - i) < 60 && <Link key={u} href={href(u)} prefetch={false} aria-current={j === i ? "page" : undefined}>{sectionLabelHe(book, u.split(".").slice(1).join("."))}</Link>)}</div>
    </nav>
  );
}

type Tab = { book: string; ref: string; he: string };
export const tabsStore = createLocalStore<Tab[]>("sefer:open-tabs", [], (raw) => (Array.isArray(raw) ? (raw as Tab[]).filter((x) => x && typeof x.ref === "string" && typeof x.he === "string").slice(0, 8) : []));

/** לשוניות לספרים הפתוחים: ספר אחד בכל לשונית, במקום האחרון שבו עצרתם */
export function OpenTabs({ book, refUrl, he }: { book: string; refUrl: string; he: string }) {
  const tabs = tabsStore.use(), [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); tabsStore.set((l) => (l.some((x) => x.book === book) ? l.map((x) => (x.book === book ? { book, ref: refUrl, he } : x)) : [...l, { book, ref: refUrl, he }].slice(-8))); }, [book, refUrl, he]);
  if (!ready || tabs.length < 2) return null;
  return (
    <nav className="ot no-print scrollbar-thin" aria-label="ספרים פתוחים" data-open-tabs={tabs.length}>
      {tabs.map((t) => <span key={t.book} data-on={t.book === book ? "" : undefined}><Link href={studyHref(t.ref)} prefetch={false} aria-current={t.book === book ? "page" : undefined}>{t.he}</Link>{t.book !== book && <button type="button" aria-label={`סגירת ${t.he}`} onClick={() => tabsStore.set((l) => l.filter((x) => x.book !== t.book))}>×</button>}</span>)}
    </nav>
  );
}

const PANES: [string, string][] = [["/siddur", "סידור"], ["/dictionary", "מילון"], ["/tehillim", "תהילים"], ["/library", "ספר אחר"], ["/notebook", "המחברת"]];
/** מסך מפוצל: ליד הטקסט פתוח דף אחר מהאתר */
export function SplitPane({ onClose }: { onClose: () => void }) {
  const s = settingsStore.use(), src = PANES.some(([h]) => h === s.split) ? s.split! : "/siddur";
  return (
    <div className="sp" data-split={src}>
      <div className="sp-bar"><span role="group" aria-label="מה לפתוח בצד">{PANES.map(([h, t]) => <button key={h} type="button" aria-pressed={h === src} onClick={() => settingsStore.set((x) => ({ ...x, split: h }))}>{t}</button>)}</span><button type="button" onClick={onClose}>סגירה</button></div>
      <iframe src={src} title={PANES.find(([h]) => h === src)![1]} onLoad={(e) => { try { e.currentTarget.contentDocument?.documentElement.classList.add("in-split"); } catch { /* דף חיצוני */ } }} />
    </div>
  );
}
