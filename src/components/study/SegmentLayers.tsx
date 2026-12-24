"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CommentatorGroup, ConnectionGroup, ConnectionItem, StudyText } from "@/lib/sefaria";
import { studyHref } from "@/lib/refs";
import { SifreiVerseLink } from "./SifreiLinks";
import { quotedWords } from "@/lib/study-layers";

/** מטמון לכל כתובת; תשובה שנכשלה נמחקת כדי שאפשר יהיה לנסות שוב */
const cache = new Map<string, Promise<unknown>>();
function getOnce<T>(url: string): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then(async (r) => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "הטעינה נכשלה");
      return j;
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p as Promise<T>;
}

function useRemote<T>(url: string | null) {
  const [state, setState] = useState<{ url: string; data?: T; error?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!url) return;
    let alive = true;
    setState(null);
    getOnce<T>(url).then(
      (data) => alive && setState({ url, data }),
      (e: Error) => alive && setState({ url, error: e.message }),
    );
    return () => void (alive = false);
  }, [url, attempt]);
  const now = state?.url === url ? state : null;
  return { data: now?.data, error: now?.error, retry: () => setAttempt((a) => a + 1) };
}

function Retry({ error, retry }: { error: string; retry: () => void }) {
  return (
    <span className="block text-xs text-muted">
      {error}{" "}
      <button type="button" onClick={(e) => (e.stopPropagation(), retry())} className="underline">
        נסו שוב
      </button>
    </span>
  );
}

/** ביאור שטיינזלץ: מהפירושים שכבר נטענו, או לפי דרישה כשהקטע מגיע למסך */
function Steinsaltz({ text, n }: { text: StudyText; n: number }) {
  const loaded = text.commentary[n]?.find((g) => g.en === "Steinsaltz");
  const pending = !loaded && text.pending[n]?.some((g) => g.en === "Steinsaltz");
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, pending]);
  const remote = useRemote<{ groups: CommentatorGroup[] }>(pending && seen ? `/api/commentary/${encodeURIComponent(text.urlRef)}?segment=${n}&names=Steinsaltz` : null);
  if (!loaded && !pending) return null;
  const comments = (loaded ?? remote.data?.groups[0])?.comments;
  return (
    <span ref={ref} className="mt-2 block rounded-e-lg border-s-4 border-gold/50 bg-surface-2/60 px-3 py-2 font-sans text-[0.95rem] leading-relaxed" data-steinsaltz>
      <span className="mb-1 block text-[10px] font-semibold text-muted">ביאור שטיינזלץ</span>
      {comments ? (
        <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: comments.map((c) => c.bodyHtml).join(" ") }} />
      ) : remote.error ? (
        <Retry error={remote.error} retry={remote.retry} />
      ) : (
        <span className="shimmer block h-8 rounded" />
      )}
    </span>
  );
}

function VerseWindow({ urlRef, item, segmentHtml, onClose }: { urlRef: string; item: ConnectionItem; segmentHtml: string; onClose: () => void }) {
  const { data, error, retry } = useRemote<{ html: string }>(`/api/preview?from=${encodeURIComponent(urlRef)}&ref=${encodeURIComponent(item.ref)}`);
  const quote = data ? quotedWords(segmentHtml, data.html) : "";
  return (
    <div
      role="dialog"
      aria-label={item.heRef}
      data-verse-window
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="no-print fixed inset-x-3 bottom-20 z-50 mx-auto max-h-[50vh] max-w-md overflow-y-auto rounded-2xl border border-gold/50 bg-surface p-4 text-start shadow-2xl"
    >
      <span className="flex items-start justify-between gap-3">
        <b className="font-serif"><Icon name="scroll" /> {item.heRef}</b>
        <button type="button" autoFocus onClick={onClose} aria-label="סגירה" className="press h-7 w-7 shrink-0 rounded-full bg-surface-2">
          ✕
        </button>
      </span>
      {data ? <span className="text-source sefaria-html mt-2 block text-lg leading-loose" dangerouslySetInnerHTML={{ __html: data.html }} /> : error ? <Retry error={error} retry={retry} /> : <span className="shimmer mt-2 block h-12 rounded" />}
      {quote && <span className="mt-2 block text-sm text-muted">המילים המצוטטות בקטע: ״{quote}״</span>}
      {item.studyRef && (
        <Link href={studyHref(item.studyRef)} className="mt-2 inline-block text-sm font-semibold text-accent hover:underline">
          לפסוק בהקשרו ←
        </Link>
      )}
    </div>
  );
}

/** "תורה אור": הפסוקים שמקושרים לקטע בגמרא */
function Verses({ text, n }: { text: StudyText; n: number }) {
  const { data, error, retry } = useRemote<{ groups: ConnectionGroup[] }>(`/api/connections/${encodeURIComponent(text.urlRef)}?segment=${n}`);
  const [open, setOpen] = useState<ConnectionItem | null>(null);
  if (error) return <Retry error={error} retry={retry} />;
  const items = data?.groups.find((g) => g.category === "Tanakh")?.items ?? [];
  if (!items.length) return null;
  return (
    <span className="no-print mt-2 flex flex-wrap items-center gap-1.5 font-sans text-xs" data-verses>
      <span className="text-muted">תורה אור:</span>
      {items.map((i) => (
        <button key={i.ref} type="button" onClick={(e) => (e.stopPropagation(), setOpen(i))} className="press rounded-lg border border-gold/50 px-2.5 py-0.5 hover:bg-surface-2">
          {i.heRef}
        </button>
      ))}
      {open && <VerseWindow urlRef={text.urlRef} item={open} segmentHtml={text.segments.find((s) => s.n === n)?.html ?? ""} onClose={() => setOpen(null)} />}
    </span>
  );
}

export default function SegmentLayers({ text, n, selected, steinsaltz }: { text: StudyText; n: number; selected: boolean; steinsaltz: boolean }) {
  const talmud = text.corpus === "BAVLI" || text.corpus === "YERUSHALMI";
  return (
    <>
      {steinsaltz && <Steinsaltz text={text} n={n} />}
      {selected && text.corpus === "TANAKH" && <SifreiVerseLink urlRef={text.urlRef} n={n} />}
      {talmud && selected && !!text.connectionCounts[n] && <Verses text={text} n={n} />}
    </>
  );
}
