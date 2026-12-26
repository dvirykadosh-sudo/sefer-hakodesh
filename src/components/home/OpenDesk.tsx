"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { LastPlace } from "@/lib/progress";
import { studyHref } from "@/lib/refs";

/** הספר האחרון, פתוח בעמוד שבו עצרתם */
export default function OpenDesk({ h }: { h: LastPlace }) {
  const [t, setT] = useState<{ n: number; label: string; html: string }[] | null>(null);
  const at = h.segment ?? 1;
  useEffect(() => {
    let on = true;
    fetch(`/api/page/${encodeURIComponent(h.urlRef)}`).then((r) => (r.ok ? r.json() : null)).then((d: { segments?: { n: number; label: string; html: string }[] } | null) => { if (on && d?.segments?.length) setT(d.segments); }).catch(() => {});
    return () => { on = false; };
  }, [h.urlRef]);
  if (!t) return null;
  const i = Math.max(0, t.findIndex((x) => x.n === at)), a = t.slice(i, i + 5), b = t.slice(i + 5, i + 11);
  const Side = ({ l }: { l: typeof t }) => <span className="od-page"><span>{l.map((x) => <span key={x.n} className={x.n === at ? "od-on" : undefined}><small>{x.label}</small> <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: x.html.replace(/<a\b[^>]*>|<\/a>|[\u0591-\u05af]/g, "") }} /> </span>)}</span></span>;
  return <Link href={studyHref(h.segment ? `${h.urlRef}.${h.segment}` : h.urlRef)} className="od" aria-label={`המשך לימוד: ${h.heRef}`} data-open-desk><b className="od-head">{h.heRef}</b><Side l={a} /><Side l={b} /><i className="od-ribbon" aria-hidden /></Link>;
}
