"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ConnectionGroup, ConnectionItem } from "@/lib/sefaria";
import { sefariaSiteUrl } from "@/lib/text-utils";
import { studyHref } from "@/lib/refs";
import { bookHe, groupByBook } from "@/lib/connection-groups";
import { addToSheet } from "@/lib/reader";

const ICONS: Record<string, string> = {
  Halakhah: "⚖️",
  Talmud: "📜",
  Mishnah: "📗",
  Tosefta: "📘",
  Tanakh: "📖",
  Midrash: "🌿",
  Responsa: "✉️",
  "Jewish Thought": "💡",
  Musar: "🕯️",
  Chasidut: "🔥",
  Kabbalah: "✨",
  Liturgy: "🙏",
};

const HINTS: Record<string, string> = {
  Halakhah: "איך נפסקה ההלכה — רמב״ם, שולחן ערוך, טור ונושאי כליהם",
  Talmud: "מקבילות בבבלי ובירושלמי — עין משפט ומסורת הש״ס",
  Tanakh: "פסוקים שמובאים או נדרשים כאן — תורה אור",
  Mishnah: "משניות קשורות",
};

type State = { status: "loading" } | { status: "error"; message: string } | { status: "done"; groups: ConnectionGroup[] };

const cache = new Map<string, ConnectionGroup[]>();

/** "קשרים": הלכה למעשה, מקבילות, פסוקים ומדרשים שמקושרים לקטע ב-Sefaria — עם תצוגה מקדימה בלחיצה */
export default function ConnectionsPanel({ urlRef, segment, onCount }: { urlRef: string; segment: number; onCount?: (n: number) => void }) {
  const key = `${urlRef}:${segment}`;
  const [state, setState] = useState<State>(() => (cache.has(key) ? { status: "done", groups: cache.get(key)! } : { status: "loading" }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const hit = cache.get(key);
    if (hit) {
      setState({ status: "done", groups: hit });
      return;
    }
    let alive = true;
    setState({ status: "loading" });
    fetch(`/api/connections/${encodeURIComponent(urlRef)}?segment=${segment}`)
      .then(async (r) => {
        const d = (await r.json()) as { groups?: ConnectionGroup[]; error?: string };
        if (!r.ok || !d.groups) throw new Error(d.error ?? "הטעינה נכשלה");
        cache.set(key, d.groups);
        if (alive) setState({ status: "done", groups: d.groups });
      })
      .catch((e: Error) => alive && setState({ status: "error", message: e.message }));
    return () => {
      alive = false;
    };
  }, [key, urlRef, segment, attempt]);

  useEffect(() => {
    if (state.status === "done") onCount?.(state.groups.reduce((s, g) => s + g.total, 0));
  }, [state, onCount]);

  if (state.status === "loading")
    return (
      <div className="space-y-3" role="status" aria-label="טוען קשרים">
        {[0, 1, 2].map((i) => (
          <div key={i} className="shimmer h-20 rounded-2xl" />
        ))}
      </div>
    );
  if (state.status === "error")
    return (
      <div className="rounded-2xl bg-accent-soft p-4 text-sm">
        <Icon name="sad" /> {state.message}{" "}
        <button onClick={() => setAttempt((a) => a + 1)} className="font-semibold text-accent underline">
          נסו שוב
        </button>
      </div>
    );
  if (!state.groups.length)
    return (
      <div className="animate-pop rounded-3xl border border-line p-6 text-center text-sm text-muted">
        <p className="text-3xl"><Icon name="columns" /></p>
        <p className="mt-2">אין מקורות מקושרים לקטע זה ב-Sefaria.</p>
      </div>
    );

  return (
    <div className="space-y-4">
      {state.groups.map((g, gi) => (
        <section key={g.category} className="animate-fade-up rounded-2xl border border-line bg-surface p-3" style={{ ["--i" as string]: gi }}>
          <h4 className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-semibold">
              <span aria-hidden className="text-lg"><Icon name={ICONS[g.category] ?? "link"} /></span>
              {g.category === "Halakhah" ? "להלכה" : g.label}
            </span>
            <span className="rounded-lg bg-surface-2 px-2 text-xs text-muted">{g.total}</span>
          </h4>
          {HINTS[g.category] && <p className="mt-0.5 text-[11px] text-muted">{HINTS[g.category]}</p>}
          <ul className="mt-2 space-y-1">
            {groupByBook(g.items).map(([book, items]) =>
              items.length < 3 ? (
                items.map((it) => <ConnectionRow key={it.ref} item={it} from={urlRef} />)
              ) : (
                <li key={book}>
                  <details data-conn-book>
                    <summary className="cursor-pointer rounded-xl px-2 py-1.5 text-sm font-semibold hover:bg-surface-2">
                      {bookHe(items)} <span className="font-normal text-muted">({items.length})</span>
                    </summary>
                    <ul className="ms-3 space-y-1 border-s border-line ps-1">
                      {items.map((it) => (
                        <ConnectionRow key={it.ref} item={it} from={urlRef} />
                      ))}
                    </ul>
                  </details>
                </li>
              ),
            )}
          </ul>
          {g.total > g.items.length && <p className="mt-1 text-[11px] text-muted">מוצגים {g.items.length} מתוך {g.total}</p>}
        </section>
      ))}
      <p className="text-center text-[11px] text-muted">הקשרים נשלפים מאגר הקישורים של Sefaria. לחצו על מקור לתצוגה מקדימה.</p>
    </div>
  );
}

type Preview = { status: "loading" } | { status: "error"; message: string } | { status: "done"; html: string };

function ConnectionRow({ item, from }: { item: ConnectionItem; from: string }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [added, setAdded] = useState(false);

  const [hover, setHover] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const toggle = () => {
    setOpen((o) => !o);
    setHover(false);
    void load();
  };
  const load = async () => {
    if (preview && preview.status !== "error") return;
    setPreview({ status: "loading" });
    try {
      const r = await fetch(`/api/preview?from=${encodeURIComponent(from)}&ref=${encodeURIComponent(item.ref)}`);
      const d = (await r.json()) as { html?: string; error?: string };
      if (!r.ok || !d.html) throw new Error(d.error ?? "הטעינה נכשלה");
      setPreview({ status: "done", html: d.html });
    } catch (e) {
      setPreview({ status: "error", message: e instanceof Error ? e.message : "הטעינה נכשלה" });
    }
  };

  return (
    <li
      className="relative"
      onPointerEnter={(e) => { if (e.pointerType === "mouse" && !open) timer.current = setTimeout(() => (setHover(true), void load()), 350); }}
      onPointerLeave={() => (clearTimeout(timer.current), setHover(false))}
    >
      {hover && !open && (
        <div role="tooltip" className="pointer-events-none absolute inset-x-1 top-full z-30 rounded-lg border border-line bg-[var(--pop,var(--surface))] p-3 text-sm shadow-lg" data-hover-preview>
          {preview?.status === "done" ? <div className="text-source sefaria-html line-clamp-5 text-base" dangerouslySetInnerHTML={{ __html: preview.html }} /> : preview?.status === "error" ? preview.message : "טוען…"}
        </div>
      )}
      <button onClick={toggle} aria-expanded={open} className="press flex w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-start text-sm transition hover:bg-surface-2">
        <span className="truncate">{item.heRef || item.ref}</span>
        <span aria-hidden className={`shrink-0 text-xs text-muted transition-transform ${open ? "-rotate-90" : ""}`}>◂</span>
      </button>
      {open && (
        <div className="animate-pop mx-1 mb-2 rounded-e-lg border-s-4 border-accent bg-bg p-3 text-sm">
          {preview?.status === "loading" && <div className="shimmer h-12 rounded-lg" />}
          {preview?.status === "error" && <p className="text-muted"><Icon name="sad" /> {preview.message}</p>}
          {preview?.status === "done" && <div className="text-source sefaria-html scrollbar-thin max-h-56 overflow-y-auto leading-relaxed" dangerouslySetInnerHTML={{ __html: preview.html }} />}
          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            {item.studyRef && (
              <Link href={studyHref(item.studyRef)} className="font-semibold text-accent hover:underline">
                ללמוד במקור ←
              </Link>
            )}
            {preview?.status === "done" && (
              <button
                onClick={() => {
                  addToSheet({ kind: "source", ref: item.ref, heRef: item.heRef, html: preview.html });
                  setAdded(true);
                }}
                className="text-muted hover:text-ink"
              >
                {added ? "✓ נוסף לדף המקורות" : "לדף מקורות"}
              </button>
            )}
            <a href={sefariaSiteUrl(item.ref)} target="_blank" rel="noreferrer" className="text-muted hover:underline">
              ב-Sefaria ↗
            </a>
          </div>
        </div>
      )}
    </li>
  );
}
