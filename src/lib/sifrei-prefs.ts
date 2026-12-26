"use client";

import { createLocalStore } from "./local-store";

/** איך נראה הטקסט בספרי הקודש */
export interface SifreiPrefs {
  scale: number;
  leading: number;
  justify: boolean;
  /** מראי מקום לפסוקים שליד הציטוטים */
  refs: boolean;
  font: "frank" | "david" | "noto" | "sans";
  /** משפט מפתח מודגש, קריאה מודרכת, מהלך הטיעון, מקורות בשוליים, מצב ערב */
  key?: boolean; guide?: boolean; flow?: boolean; side?: boolean; evening?: boolean;
  /** מילים בדקה, לפי מה שנמדד במכשיר */
  wpm?: number;
}
export const sifreiPrefs = createLocalStore<SifreiPrefs>("sefer:sifrei-prefs", { scale: 1, leading: 2, justify: true, refs: true, font: "frank" });
export const SIFREI_FONTS: [SifreiPrefs["font"], string, string][] = [
  ["frank", "פרנק ריהל", '"Frank Ruhl Libre", serif'],
  ["david", "דוד", '"David Libre", "David", serif'],
  ["noto", "נוטו", '"Noto Serif Hebrew", serif'],
  ["sans", "בלי תגים", '"IBM Plex Sans Hebrew", sans-serif'],
];

/** סימון, הערה או סימנייה על פסקה: המפתח הוא "code/unit/b12" */
export interface SifreiMark {
  c?: "sun" | "mint" | "sky" | "pink";
  note?: string;
  text: string;
  title: string;
  at: number;
}
export const sifreiMarks = createLocalStore<Record<string, SifreiMark>>("sefer:sifrei-marks", {}, (raw) =>
  raw && typeof raw === "object" && !Array.isArray(raw)
    ? Object.fromEntries(Object.entries(raw as Record<string, SifreiMark>).filter(([k, v]) => /^[a-z]{2}\/[\w-]+\/b\d+$/.test(k) && v && typeof v.text === "string"))
    : {},
);
export function setMark(key: string, patch: Partial<SifreiMark> & { text: string; title: string }): void {
  sifreiMarks.set((all) => {
    const m = { ...all[key], ...patch, at: Date.now() };
    const next = { ...all };
    if (!m.c && !m.note?.trim()) delete next[key];
    else next[key] = m;
    return next;
  });
}
export const MARK_COLORS = [["sun", "צהוב"], ["mint", "ירוק"], ["sky", "תכלת"], ["pink", "ורוד"]] as const;
