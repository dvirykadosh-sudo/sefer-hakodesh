"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import { bookUrlTitle, firstSection, type Book } from "@/lib/catalog";
import { heRefFromUrl, makeUrlRef, studyHref } from "@/lib/refs";
import { stripHtml } from "@/lib/text-utils";

/** הצצה לעמוד הראשון של ספר */
export default function Peek({ b, onClose }: { b: Book; onClose: () => void }) {
  const ref = makeUrlRef(b, firstSection(b)), [l, setL] = useState<{ n: number; html: string }[] | null | undefined>();
  useEffect(() => { fetch(`/api/page/${ref}`).then((r) => (r.ok ? r.json() : null)).then((d) => setL(d?.segments ?? null)).catch(() => setL(null)); }, [ref]);
  return (
    <InfoDialog title={heRefFromUrl(ref)} onClose={onClose}>
      <div className="pk" data-peek aria-live="polite">
        {l === undefined ? <p>פותח את העמוד הראשון…</p> : !l?.length ? <p>העמוד לא נטען. אפשר לפתוח את הספר עצמו.</p> : l.slice(0, 7).map((s) => <p key={s.n}>{stripHtml(s.html)}</p>)}
      </div>
      <p className="mt-4 flex flex-wrap gap-3"><Link href={studyHref(ref)} className="press inline-flex min-h-11 items-center rounded-lg bg-accent px-6 font-bold text-bg">להמשיך לקרוא</Link><Link href={`/book/${bookUrlTitle(b)}`} className="press inline-flex min-h-11 items-center rounded-lg border border-line px-5">לדף הספר</Link></p>
    </InfoDialog>
  );
}
