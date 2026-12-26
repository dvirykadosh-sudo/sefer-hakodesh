"use client";

import { sure } from "@/lib/sure";
import { useEffect, useRef, useState } from "react";
import { deleteClip, loadClip, saveClip } from "@/lib/recordings";

const MAX_MS = 5 * 60_000;

/** הקלטת חזרה בעל פה על קטע. ההקלטה נשארת בדפדפן ואינה נשלחת */
export default function SegmentRecorder({ refKey, className }: { refKey: string; className: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [rec, setRec] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    let alive = true;
    let made: string | null = null;
    loadClip(refKey)
      .then((b) => {
        if (alive && b) setUrl((made = URL.createObjectURL(b)));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
      if (recorder.current?.state === "recording") recorder.current.stop();
      setUrl(null);
    };
  }, [refKey]);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const stop = window.setTimeout(() => r.state === "recording" && r.stop(), MAX_MS);
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = async () => {
        window.clearTimeout(stop);
        stream.getTracks().forEach((t) => t.stop());
        setRec(false);
        const blob = new Blob(chunks, { type: r.mimeType });
        if (!blob.size) return;
        await saveClip(refKey, blob).catch(() => setError("ההקלטה לא נשמרה (אין מקום בדפדפן)"));
        setUrl(URL.createObjectURL(blob));
      };
      recorder.current = r;
      r.start();
      setRec(true);
    } catch {
      setError("אין גישה למיקרופון. אפשר לאשר אותה בהגדרות הדפדפן.");
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5" data-recorder>
      <button type="button" className={className} aria-pressed={rec} onClick={() => (rec ? recorder.current?.stop() : void start())}>
        {rec ? "סיום ההקלטה" : url ? "הקלטה מחדש" : "הקלטת חזרה"}
      </button>
      {rec && (
        <span role="status" className="text-xs font-semibold text-[var(--c-bavli)]">
          מקליט…
        </span>
      )}
      {url && !rec && (
        <>
          <audio controls src={url} className="h-8 max-w-56" aria-label="ההקלטה שלי" />
          <button
            type="button"
            className="text-xs text-muted underline hover:text-ink"
            onClick={async () => {
              if (!await sure("למחוק את ההקלטה של הקטע?")) return;
              void deleteClip(refKey).then(() => setUrl(null));
            }}
          >
            מחיקה
          </button>
        </>
      )}
      {error && <span className="text-xs">{error}</span>}
    </span>
  );
}
