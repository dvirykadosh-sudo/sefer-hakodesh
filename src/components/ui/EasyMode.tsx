"use client";

import { settingsStore } from "@/lib/reader";
import { toast } from "@/lib/toast";
/** אותיות וכפתורים גדולים בכל האתר, בלחיצה אחת */
export default function EasyMode() {
  const s = settingsStore.use(), on = s.uiScale >= 1.3 && !!s.bigTargets;
  return <button type="button" aria-pressed={on} data-easy={on} className="easy-btn easy-alt" onClick={() => { settingsStore.set((x) => on ? { ...x, uiScale: 1, scale: 1, bigTargets: false, simple: false } : { ...x, uiScale: 1.3, scale: 1.5, bigTargets: true, simple: true }); toast(on ? "חזרנו לגודל הרגיל" : "האותיות גדולות עכשיו בכל האתר"); }}>{on ? "לחזור לגודל הרגיל" : "אותיות גדולות בכל האתר"}</button>;
}
