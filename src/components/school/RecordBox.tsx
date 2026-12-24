"use client";

import { useSyncExternalStore } from "react";
import SegmentRecorder from "@/components/study/SegmentRecorder";
import { recordingSupported } from "@/lib/recordings";

const never = () => () => {};
/** תיבת הקלטה עצמית: קוראים, שומעים ומשפרים. ההקלטה נשמרת רק במכשיר */
export default function RecordBox({ id, title, text }: { id: string; title: string; text: string }) {
  const ok = useSyncExternalStore(never, recordingSupported, () => false);
  return ok && (
    <section className="no-print mt-12 border-t border-line pt-8" aria-labelledby={`rec-${id}`} data-record>
      <h2 id={`rec-${id}`} className="font-serif text-3xl font-bold">{title}</h2>
      <p className="mt-2 max-w-2xl text-lg text-muted">{text} ההקלטה נשמרת רק במכשיר הזה ולא נשלחת לאף אחד.</p>
      <div className="mt-4"><SegmentRecorder key={id} refKey={id} className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent" /></div>
    </section>
  );
}
