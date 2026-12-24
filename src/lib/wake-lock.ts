"use client";

import { useEffect } from "react";

/** משאיר את המסך דלוק כל עוד on. בדפדפן שלא תומך לא קורה כלום */
export function useWakeLock(on: boolean): void {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let off = false;
    const ask = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then((l) => (off ? void l.release() : (lock = l)), () => {});
    };
    ask();
    // הדפדפן משחרר את הנעילה כשעוברים לשונית
    document.addEventListener("visibilitychange", ask);
    return () => {
      off = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
    };
  }, [on]);
}
