"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";
import { isPageSaved, markOpened, offlineSupported, removePageTracked, savedPageSize, savePageTracked } from "@/lib/offline";
import { studyHref } from "@/lib/refs";
import { useClientValue } from "@/lib/local-store";

/** שמירת הפרק/הדף (כולל הפירושים שנטענו בו) לקריאה בלי רשת */
export default function OfflineSaveButton({ urlRef }: { urlRef: string }) {
  const supported = useClientValue(offlineSupported, false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const [size, setSize] = useState<number | null>(null);
  const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))}KB` : `${(b / 1024 / 1024).toFixed(1)}MB`);
  const path = studyHref(urlRef);

  useEffect(() => {
    if (!supported) return;
    let alive = true;
    isPageSaved(path).then((s) => {
      if (!alive || !s) return;
      setState("saved");
      markOpened(path);
      savedPageSize(path).then((n) => alive && setSize(n));
    });
    return () => {
      alive = false;
    };
  }, [supported, path]);

  if (!supported) return null;

  const click = async () => {
    if (state === "saved") {
      await removePageTracked(path);
      setState("idle");
      setSize(null);
      return;
    }
    setState("saving");
    try {
      await savePageTracked(path);
      setState("saved");
      setSize(await savedPageSize(path));
    } catch (e) {
      setError((e as Error).message);
      setState("error");
    }
  };

  return (
    <button
      onClick={click}
      disabled={state === "saving"}
      aria-label={state === "saved" ? "שמור לקריאה בלי רשת — לחצו להסרה" : "שמירת הדף לקריאה בלי רשת"}
      data-offline-size={size ?? undefined}
      title={state === "saved" ? `שמור לקריאה בלי רשת${size ? ` (${fmtSize(size)})` : ""} — לחצו להסרה` : state === "error" ? error : "שמירת הדף לקריאה בלי רשת"}
      className={`press no-print inline-flex items-center gap-1 min-h-9 rounded-lg px-2 text-sm disabled:opacity-50 ${state === "saved" ? "text-[var(--c-mishnah)]" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
    >
      <span aria-hidden>{state === "saving" ? <Icon name="hourglass" /> : state === "saved" ? "✓" : state === "error" ? <Icon name="warning" /> : <Icon name="download" />}</span>
      <span className="hidden 2xl:inline">{state === "saving" ? "שומר…" : state === "saved" ? `שמור בלי רשת${size ? ` · ${fmtSize(size)}` : ""}` : state === "error" ? "לא נשמר" : "בלי רשת"}</span>
    </button>
  );
}
