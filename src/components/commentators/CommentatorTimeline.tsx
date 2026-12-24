"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { CommentatorProfile } from "@/lib/commentator-profiles";
import { ERA_LABELS, type Era } from "@/lib/commentators";
import { timelineMarks, timelineWindow } from "@/lib/reading-tools";
import Avatar from "@/components/fun/Avatar";

const ERA_COLOR: Record<Era, string> = {
  TANNAIM_AMORAIM: "var(--c-mishnah)",
  TARGUM: "var(--c-tanakh)",
  GEONIM: "var(--sky)",
  RISHONIM: "var(--c-bavli)",
  ACHARONIM: "var(--c-yerushalmi)",
  OTHER: "var(--muted)",
};
const yr = (y: number) => (y < 0 ? `${-y} לפנה״ס` : String(y));

type Row = Pick<CommentatorProfile, "slug" | "nameHe" | "era" | "disputes" | "years">;

/** ציר הזמן: זום (טווח שנים) וסינון לפי תקופה */
export default function CommentatorTimeline({ rows }: { rows: Row[] }) {
  const [eras, setEras] = useState<Set<Era>>(new Set());
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState(965);
  const present = (Object.keys(ERA_COLOR) as Era[]).filter((e) => rows.some((c) => c.era === e));
  const shown = useMemo(() => rows.filter((c) => !eras.size || eras.has(c.era)), [rows, eras]);
  const win = timelineWindow(center, zoom);
  const inWin = shown.filter((c) => c.years!.to >= win.min && c.years!.from <= win.max);
  const pct = (y: number) => ((Math.min(Math.max(y, win.min), win.max) - win.min) / (win.max - win.min)) * 100;
  const fitEra = (e: Era) => {
    const ys = rows.filter((c) => c.era === e).map((c) => c.years!);
    const lo = Math.min(...ys.map((y) => y.from));
    const hi = Math.max(...ys.map((y) => y.to));
    setEras(new Set([e]));
    setCenter(Math.round((lo + hi) / 2));
    setZoom(Math.max(1, Math.min(16, 2130 / Math.max(80, hi - lo + 60))));
  };
  const chip = "press rounded-lg border px-2.5 py-0.5 text-xs transition";

  return (
    <section aria-label="ציר זמן" className="rounded-3xl border border-line bg-surface p-4 sm:p-6" data-timeline>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-muted">תקופה:</span>
        <button type="button" onClick={() => (setEras(new Set()), setZoom(1), setCenter(965))} aria-pressed={!eras.size} className={`${chip} ${!eras.size ? "border-accent bg-accent-soft font-bold" : "border-line"}`} data-era-all>
          הכל
        </button>
        {present.map((e) => (
          <span key={e} className="inline-flex">
            <button
              type="button"
              aria-pressed={eras.has(e)}
              onClick={() => setEras((s) => { const n = new Set(s); if (n.has(e)) n.delete(e); else n.add(e); return n; })}
              className={`${chip} inline-flex items-center gap-1 rounded-e-none ${eras.has(e) ? "border-accent bg-accent-soft font-bold" : "border-line"}`}
              data-era-filter={e}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: ERA_COLOR[e] }} /> {ERA_LABELS[e]}
            </button>
            <button type="button" onClick={() => fitEra(e)} title={`זום ל${ERA_LABELS[e]}`} aria-label={`זום לתקופת ה${ERA_LABELS[e]}`} className={`${chip} rounded-s-none border-s-0 border-line`} data-era-fit={e}>
              <Icon name="search" />
            </button>
          </span>
        ))}
        <span className="ms-auto inline-flex items-center gap-1" role="group" aria-label="זום">
          <button type="button" onClick={() => setZoom((z) => Math.max(1, z / 1.6))} disabled={zoom <= 1} className={`${chip} border-line disabled:opacity-40`} aria-label="הקטנה" data-zoom-out>
            −
          </button>
          <span className="w-12 text-center text-xs tabular-nums" data-zoom-level>×{zoom.toFixed(1)}</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(16, z * 1.6))} className={`${chip} border-line`} aria-label="הגדלה" data-zoom-in>
            +
          </button>
        </span>
      </div>
      {zoom > 1 && (
        <label className="mb-3 flex items-center gap-2 text-xs text-muted">
          <span className="shrink-0">מרכז הציר: {yr(center)}</span>
          <input type="range" min={-100} max={2030} step={10} value={center} onChange={(e) => setCenter(Number(e.target.value))} className="flex-1 accent-[var(--color-accent)]" data-timeline-center />
          <span className="shrink-0">
            {yr(win.min)}–{yr(win.max)}
          </span>
        </label>
      )}
      <div className="relative mb-2 ms-44 me-1 h-5 text-[11px] text-muted sm:ms-60" aria-hidden>
        {timelineMarks(win.min, win.max).map((m) => (
          <span key={m} className="absolute translate-x-1/2" style={{ insetInlineStart: `${pct(m)}%` }}>
            {m}
          </span>
        ))}
      </div>
      <ol className="space-y-1.5">
        {inWin.map((c, i) => {
          const y = c.years!;
          const left = pct(y.from);
          const width = Math.max(0.8, pct(y.to) - left);
          return (
            <li key={c.slug} className="animate-fade-up" style={{ ["--i" as string]: Math.min(i, 20) }} data-timeline-row={c.era}>
              <Link href={`/commentators/${encodeURIComponent(c.slug)}`} className="group flex items-center gap-3 rounded-xl px-1 py-0.5 transition hover:bg-surface-2">
                <span className="flex w-40 shrink-0 items-center gap-2 sm:w-56">
                  <Avatar name={c.nameHe} colorKey={c.slug} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold group-hover:text-accent">{c.nameHe}</span>
                    <span className="block text-[11px] text-muted">
                      {y.approx && "~"}
                      {yr(y.from)}-{yr(y.to)}
                      {c.disputes > 0 && ` · ${c.disputes}`}
                    </span>
                  </span>
                </span>
                <span className="relative h-3 flex-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <span
                    className={`absolute inset-y-0 rounded-full transition-all ${y.approx ? "opacity-60" : ""}`}
                    style={{ insetInlineStart: `${left}%`, width: `${width}%`, background: ERA_COLOR[c.era], backgroundImage: y.approx ? "repeating-linear-gradient(45deg, transparent 0 4px, rgba(255,255,255,.35) 4px 8px)" : undefined }}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      {!inWin.length && <p className="py-6 text-center text-sm text-muted">אין מפרשים בטווח הזה — נסו להקטין את הזום</p>}
    </section>
  );
}
