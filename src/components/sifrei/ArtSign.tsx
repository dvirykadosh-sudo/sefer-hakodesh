"use client";

import { createLocalStore } from "@/lib/local-store";
import { sifreiPrefs } from "@/lib/sifrei-prefs";

const store = createLocalStore<{ t: string }>("sefer:my-dedication", { t: "" });
/** חתימת סיום: ההקדשה שלכם לכל לימוד, נשמרת במכשיר בלבד */
export default function ArtSign() {
  const s = store.use();
  return <div className="art-sign" data-art-sign><label><span className="text-muted">הלימוד הזה מוקדש ל</span><input value={s.t} maxLength={80} onChange={(e) => store.set(() => ({ t: e.target.value }))} placeholder="שם או משפט משלכם" /></label></div>;
}
/** זמן קריאה לפי הקצב שנמדד אצלכם */
export function PaceTime({ words }: { words: number }) {
  const w = sifreiPrefs.use().wpm;
  return <>{w ? `${Math.max(1, Math.round(words / w))} דקות בקצב שלכם` : `כ-${Math.max(1, Math.round(words / 200))} דקות קריאה`}</>;
}
