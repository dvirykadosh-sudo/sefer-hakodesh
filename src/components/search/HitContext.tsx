"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { studyHref } from "@/lib/refs";

export type Ctx = { heRef: string; base: string; focus: number; total: number; segments: { n: number; label: string; html: string }[] };
const cache = new Map<string, Promise<Ctx>>();
export function loadContext(studyRef: string, n: number): Promise<Ctx> {
  const key = `${studyRef}|${n}`;
  let p = cache.get(key);
  if (!p) {
    p = fetch(`/api/context?ref=${encodeURIComponent(studyRef)}&n=${n}`).then(async (r) => {
      const j = (await r.json()) as Ctx & { error?: string };
      if (!r.ok) throw new Error(j.error ?? "לא נטען");
      return j;
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

function Segments({ ctx }: { ctx: Ctx }) {
  const base = ctx.base;
  return (
    <ol className="space-y-1.5">
      {ctx.segments.map((s) => (
        <li key={s.n} className={`rounded-xl px-2 py-1 ${s.n === ctx.focus ? "bg-accent-soft ring-1 ring-gold/50" : ""}`} data-context-seg={s.n === ctx.focus ? "focus" : "near"}>
          <Link href={studyHref(`${base}.${s.n}`)} className="me-1 text-xs font-bold text-accent">
            {s.label}
          </Link>
          <span className="sefaria-html font-serif leading-relaxed" dangerouslySetInnerHTML={{ __html: s.html }} />
        </li>
      ))}
    </ol>
  );
}

/** "ללימוד ←" עם תצוגה מקדימה של ההקשר בריחוף, וכפתור "הקשר רחב" שפותח את הקטעים שסביב התוצאה */
export function HitStudyLink({ studyRef, href }: { studyRef: string; href?: string }) {
  const [peek, setPeek] = useState<Ctx | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enter = () => {
    timer.current = setTimeout(() => void loadContext(studyRef, 1).then(setPeek).catch(() => undefined), 450);
  };
  const leave = () => {
    if (timer.current) clearTimeout(timer.current);
    setPeek(null);
  };
  return (
    <span className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <Link href={href ?? studyHref(studyRef)} onFocus={enter} onBlur={leave} className="font-semibold text-accent hover:underline">
        ללימוד ←
      </Link>
      {peek && (
        <span role="tooltip" className="animate-pop absolute end-0 top-full z-30 mt-1 block max-h-72 w-[min(28rem,80vw)] overflow-y-auto rounded-2xl border border-line bg-surface p-3 text-start text-sm shadow-2xl" data-context-peek>
          <b className="mb-1 block text-xs text-muted">{peek.heRef} — הקשר</b>
          <Segments ctx={peek} />
        </span>
      )}
    </span>
  );
}

export function HitWideContext({ studyRef }: { studyRef: string }) {
  const [state, setState] = useState<{ status: "closed" | "loading" | "open" | "error"; ctx?: Ctx; error?: string }>({ status: "closed" });
  const toggle = async () => {
    if (state.status === "open") return setState({ status: "closed" });
    setState({ status: "loading" });
    try {
      setState({ status: "open", ctx: await loadContext(studyRef, 3) });
    } catch (e) {
      setState({ status: "error", error: e instanceof Error ? e.message : "לא נטען" });
    }
  };
  return (
    <>
      <button type="button" onClick={toggle} aria-expanded={state.status === "open"} className="text-muted hover:text-ink" data-wide-context>
        {state.status === "loading" ? "טוען…" : state.status === "open" ? "▲ פחות הקשר" : "↕ הקשר רחב"}
      </button>
      {state.status === "open" && state.ctx && (
        <span className="mt-2 block basis-full rounded-2xl bg-surface-2 p-3" data-wide-context-body>
          <Segments ctx={state.ctx} />
        </span>
      )}
      {state.status === "error" && (
        <span role="alert" className="basis-full text-xs text-[var(--c-bavli)]">
          {state.error} ·{" "}
          <button type="button" onClick={toggle} className="underline">
            נסו שוב
          </button>
        </span>
      )}
    </>
  );
}
