"use client";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatDualDate, renderShareImage, shareOrDownload } from "@/lib/browser-tools";

import { learningStreak } from "@/lib/progress";
import { dayKey, statsStore, studiedOnDay } from "@/lib/stats";
/** ״למדתי היום״: תמונה עם מה שנלמד היום. מוצג רק כשיש מה לספר */
export default function TodayCard() {
  const s = statsStore.use(), l = studiedOnDay(s, dayKey()), [msg, setMsg] = useState("");
  if (!l.length) return null;
  const go = async () => {
    const n = learningStreak().streak, list = l.slice(0, 5).map((x) => x.heRef).join("\n");
    try { const b = await renderShareImage({ html: `${l.slice(0, 5).map((x) => x.heRef).join(", ")}${l.length > 5 ? `, ועוד ${l.length - 5}` : ""}`, banner: "למדתי היום", heRef: n > 1 ? `יום ${n} ברצף` : "לימוד היום", subtitle: formatDualDate(new Date()), theme: document.documentElement.dataset.theme }); const r = await shareOrDownload(b, "today.png", list); setMsg(r === "shared" ? "נשלח" : "התמונה ירדה למכשיר"); } catch { setMsg("יצירת התמונה לא הצליחה. נסו שוב."); }
  };
  return <p className="my-6 flex flex-wrap items-center gap-3"><button type="button" className="btn btn-1" onClick={() => void go()} data-today-card><Icon name="share" /> למדתי היום: כרטיס לשיתוף</button><span role="status">{msg}</span></p>;
}
