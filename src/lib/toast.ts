"use client";

// הודעות קופצות קטנות ואחידות לכל האתר ("הועתק", "נשמר"...). מוצגות ע"י <Toaster /> ב-layout.

export interface ToastMsg {
  id: number;
  text: string;
  icon?: string;
  undo?: () => void;
}

const EVENT = "sefer:toast";
let seq = 0;

export function toast(text: string, icon = "✓", undo?: () => void): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ToastMsg>(EVENT, { detail: { id: ++seq, text, icon, undo } }));
}

export function onToast(cb: (m: ToastMsg) => void): () => void {
  const h = (e: Event) => cb((e as CustomEvent<ToastMsg>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}

/** העתקה ללוח עם הודעה; מחזיר האם הצליח */
export async function copyText(text: string, message = "הועתק"): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    toast(message, "📋");
    return true;
  } catch {
    toast("ההעתקה נחסמה בדפדפן", "⚠️");
    return false;
  }
}
