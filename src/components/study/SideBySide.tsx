"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { StudyText } from "@/lib/sefaria";
import type { VersionInfo, VersionSegment } from "@/lib/versions";

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "הטעינה נכשלה");
  return j;
}

/** שתי מהדורות זו לצד זו. בלי מהדורה נבחרת מוצגת תצוגת הלימוד הרגילה */
export default function SideBySide({ text, children }: { text: StudyText; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<VersionInfo[] | null>(null);
  const [chosen, setChosen] = useState("");
  const [other, setOther] = useState<VersionSegment[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const base = `/api/versions/${encodeURIComponent(text.urlRef)}`;

  useEffect(() => {
    setChosen("");
    setOpen(false);
    setVersions(null);
    setError("");
  }, [base]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setError("");
    getJson<{ versions: VersionInfo[] }>(base).then(
      (j) => alive && setVersions(j.versions),
      (e: Error) => alive && setError(e.message),
    );
    return () => void (alive = false);
  }, [open, base, attempt]);

  useEffect(() => {
    setOther(null);
    if (!chosen) return;
    let alive = true;
    setError("");
    getJson<{ segments: VersionSegment[] }>(`${base}?v=${encodeURIComponent(chosen)}`).then(
      (j) => alive && setOther(j.segments),
      (e: Error) => alive && setError(e.message),
    );
    return () => void (alive = false);
  }, [chosen, base, attempt]);

  const byKey = new Map(other?.map((s) => [s.key, s.html]));
  const info = versions?.find((v) => v.title === chosen);
  const label = (v: VersionInfo) => v.heTitle || v.title;

  return (
    <>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2 text-sm" data-side-by-side>
        {!open ? (
          <button type="button" onClick={() => setOpen(true)} className="press rounded-full border-2 border-line px-3 py-1 hover:border-accent">
            📚 שתי מהדורות זו לצד זו
          </button>
        ) : versions ? (
          <label className="flex min-w-0 items-center gap-2">
            מהדורה נוספת
            <select value={chosen} onChange={(e) => setChosen(e.target.value)} className="min-w-0 max-w-[60vw] rounded-md border border-line bg-bg px-2 py-1 text-ink">
              <option value="">— ללא —</option>
              {versions.map((v) => (
                <option key={v.title} value={v.title}>
                  {label(v)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          !error && <span className="text-muted">טוען מהדורות…</span>
        )}
        {error && (
          <span className="text-muted">
            {error}{" "}
            <button type="button" onClick={() => setAttempt((a) => a + 1)} className="underline">
              נסו שוב
            </button>
          </span>
        )}
      </div>
      {!chosen ? (
        children
      ) : !other ? (
        !error && <div className="shimmer h-40 rounded-2xl" />
      ) : (
        <div className="space-y-2" data-two-versions>
          <p className="text-xs text-muted">
            מימין: הנוסח הראשי · משמאל: {info ? `${label(info)} (${info.license})` : chosen}
          </p>
          {text.segments.map((s) => (
            <div key={s.n} className="grid gap-3 rounded-2xl border border-line bg-surface p-3 sm:grid-cols-2">
              <span data-ref={s.ref} data-seg={s.n} className="text-source sefaria-html reader-source block" dangerouslySetInnerHTML={{ __html: s.html }} />
              <span className="text-source sefaria-html reader-source block border-t border-line pt-2 sm:border-s sm:border-t-0 sm:ps-3 sm:pt-0" dangerouslySetInnerHTML={{ __html: byKey.get(s.path.join(":")) || "<i>הקטע חסר במהדורה זו</i>" }} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
