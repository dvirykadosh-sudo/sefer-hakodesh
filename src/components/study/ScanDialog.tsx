"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";
import type { Scan } from "@/lib/sefaria";
import InfoDialog from "@/components/ui/InfoDialog";

/** הדף המקורי: צילומי דפוס וכתבי יד מ-Sefaria */
export default function ScanDialog({ urlRef, heRef, onClose }: { urlRef: string; heRef: string; onClose: () => void }) {
  const [scans, setScans] = useState<Scan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [broken, setBroken] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setError(null);
    fetch(`/api/scans/${encodeURIComponent(urlRef)}`)
      .then(async (r) => {
        const d = (await r.json()) as { scans?: Scan[]; error?: string };
        if (!r.ok || !d.scans) throw new Error(d.error ?? "הטעינה נכשלה");
        if (alive) setScans(d.scans);
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [urlRef, attempt]);
  const s = scans?.[i];
  return (
    <InfoDialog title={`הדף המקורי — ${heRef}`} onClose={onClose} wide>
      <div data-scans>
        {error && (
          <p>
            <Icon name="sad" /> {error}{" "}
            <button type="button" onClick={() => setAttempt((a) => a + 1)} className="text-accent underline">
              נסו שוב
            </button>
          </p>
        )}
        {!scans && !error && <div className="shimmer h-80 rounded-2xl" role="status" aria-label="טוען סריקות" />}
        {scans?.length === 0 && <p className="text-muted">אין ב-Sefaria סריקה של הפרק הזה.</p>}
        {scans && scans.length > 0 && s && (
          <>
            <label className="flex flex-wrap items-center gap-2 text-sm">
              סריקה
              <select value={i} onChange={(e) => (setI(Number(e.target.value)), setBroken(false))} className="min-w-0 max-w-full rounded-lg border border-line bg-bg px-2 py-1">
                {scans.map((x, k) => (
                  <option key={x.image} value={k}>
                    {x.title} · {x.page}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => setZoom((z) => !z)} aria-pressed={zoom} className="press rounded-lg border border-line px-3 py-1 hover:border-accent">
                {zoom ? "התאמה לחלון" : "הגדלה"}
              </button>
              <a href={s.image} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                בגודל מלא ↗
              </a>
            </label>
            <div className="scrollbar-thin mt-3 max-h-[65vh] overflow-auto rounded-xl border border-line bg-bg" tabIndex={0} role="group" aria-label="הסריקה — אפשר לגלול">
              {broken ? (
                <p className="p-4 text-muted">התמונה לא נטענה. נסו לפתוח אותה בגודל מלא.</p>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={s.image} src={s.image} alt={`צילום ${s.title}, ${s.page}`} onError={() => setBroken(true)} className={zoom ? "max-w-none" : "mx-auto max-w-full"} />
              )}
            </div>
            <p className="mt-2 text-xs text-muted">
              מתוך Sefaria{s.credit ? ` · ${s.credit}` : ""}
              {s.source && (
                <>
                  {" · "}
                  <a href={s.source} target="_blank" rel="noreferrer" className="underline">
                    מקור הסריקה ↗
                  </a>
                </>
              )}
            </p>
          </>
        )}
      </div>
    </InfoDialog>
  );
}
