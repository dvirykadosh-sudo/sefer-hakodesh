"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";
import { onToast, type ToastMsg } from "@/lib/toast";
import { haptic, settingsStore } from "@/lib/reader";

/** מציג הודעות קופצות (toast) — אחת או שתיים בכל פעם, נעלמות אחרי 2.4 שניות */
export default function Toaster() {
  const [list, setList] = useState<ToastMsg[]>([]);
  useEffect(
    () =>
      onToast((m) => {
        setList((l) => [...l.slice(-1), m]);
        haptic(10);
        setTimeout(() => setList((l) => l.filter((x) => x.id !== m.id)), settingsStore.get().toastLong ? 6000 : 2400);
      }),
    [],
  );
  return (
    <div role="status" aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-32 z-[80] flex flex-col items-center gap-2 lg:bottom-8">
      {list.map((m) => (
        <p key={m.id} className="animate-pop flex items-center gap-2 rounded-lg border border-gold/50 bg-surface px-4 py-2 text-sm font-semibold shadow-xl">
          {m.icon && <Icon name={m.icon} />}
          {m.text}
        </p>
      ))}
    </div>
  );
}
