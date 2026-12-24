"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";
import { createLocalStore } from "@/lib/local-store";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const dismissedStore = createLocalStore<number>("sefer:install-dismissed", 0, (raw) => (typeof raw === "number" ? raw : 0));

/** באנר הזמנה להתקנת האתר כאפליקציה (כשהדפדפן מציע) — נסגר לחודש בלחיצה על ✕ */
export default function InstallPrompt() {
  const [ev, setEv] = useState<BIPEvent | null>(null);
  const dismissed = dismissedStore.use();
  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault();
      setEv(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", on);
    const installed = () => setEv(null);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", on);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  if (!ev || Date.now() - dismissed < 30 * 86_400_000) return null;
  return (
    <div role="dialog" aria-label="התקנת ספר הקודש" className="no-print animate-pop fixed inset-x-3 bottom-20 z-[70] mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-gold/50 bg-surface p-3 shadow-2xl lg:bottom-6" data-install-prompt>
      <span className="text-3xl" aria-hidden>
        <Icon name="book" />
      </span>
      <p className="flex-1 text-sm">
        <b>ספר הקודש כאפליקציה</b>
        <span className="block text-xs text-muted">פתיחה מהירה מהמסך הראשי, ולימוד גם בלי רשת.</span>
      </p>
      <button
        type="button"
        onClick={async () => {
          await ev.prompt();
          await ev.userChoice.catch(() => null);
          setEv(null);
        }}
        className="press rounded-lg bg-accent px-4 py-1.5 text-sm font-bold text-bg"
      >
        התקנה
      </button>
      <button type="button" onClick={() => dismissedStore.set(Date.now())} aria-label="לא עכשיו" className="px-1 text-muted hover:text-ink">
        ✕
      </button>
    </div>
  );
}
