"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";
import { onToast, type ToastMsg } from "@/lib/toast";
import { buzz, settingsStore } from "@/lib/reader";

/** מציג הודעות קופצות (toast) — אחת או שתיים בכל פעם, נעלמות אחרי 2.4 שניות */
export default function Toaster() {
  const [list, setList] = useState<ToastMsg[]>([]);
  useEffect(
    () =>
      onToast((m) => {
        setList((l) => [...l.slice(-1), m]);
        buzz(/^(🔖|⭐)$/.test(m.icon ?? "") ? "mark" : /^(⚠|❌)/.test(m.icon ?? "") ? "bad" : /^(🎉|🏆)/.test(m.icon ?? "") ? "done" : /^(🗑|☆)/.test(m.icon ?? "") ? "off" : "tap");
        setTimeout(() => setList((l) => l.filter((x) => x.id !== m.id)), m.undo ? 7000 : settingsStore.get().toastLong ? 6000 : 2400);
      }),
    [],
  );
  return (
    <div role="status" aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 top-[calc(.8rem+env(safe-area-inset-top))] z-[80] flex flex-col items-center gap-2">
      {list.map((m) => (
        <p key={m.id} className="pill" data-toast>
          {m.icon && <Icon name={m.icon} />}
          {m.text}
          {m.undo && <button type="button" onClick={() => { m.undo!(); setList((l) => l.filter((x) => x.id !== m.id)); }}>ביטול</button>}
        </p>
      ))}
    </div>
  );
}
