"use client";

import { useEffect } from "react";
import { toast } from "@/lib/toast";
import { offlineMaintenance } from "@/lib/offline";

/** רישום ה-Service Worker (בגרסת הייצור בלבד — בפיתוח הוא היה מגיש קוד ישן) */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // גרסה חדשה הופעלה (ה-SW מבצע skipWaiting + clients.claim) — מציעים לרענן
    const hadController = !!navigator.serviceWorker.controller;
    let notified = false;
    const onChange = () => {
      if (!hadController || notified) return;
      notified = true;
      toast("גרסה חדשה של האתר זמינה — רעננו את הדף (F5) כדי לקבל אותה", "✨");
    };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);
    const register = () =>
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          // בדיקת עדכון כשחוזרים ללשונית
          const check = () => document.visibilityState === "visible" && reg.update().catch(() => undefined);
          document.addEventListener("visibilitychange", check);
          // תחזוקת התוכן השמור ברקע: ניקוי ישן, רענון, והדף היומי מראש
          const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 4000));
          navigator.serviceWorker.ready.then(() => idle(() => void offlineMaintenance().catch(() => undefined)));
        })
        .catch(() => undefined);
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
