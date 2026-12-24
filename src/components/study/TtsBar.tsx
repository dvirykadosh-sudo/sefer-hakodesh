"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** סרגל הקראה צף: קטע קודם/הבא, עצירה, לולאה, "שוב לאט", מהירות (לכל ספר), כתוביות, שמע בלבד, טיימר שינה וזמן שעבר */
export default function TtsBar({
  rate,
  onRate,
  onSlow,
  captions,
  onCaptions,
  onAudioOnly,
  label,
  startedAt,
  loop,
  sleepAt,
  onPrev,
  onNext,
  onStop,
  onLoop,
  onSleep,
}: {
  rate: number;
  onRate: (r: number) => void;
  onSlow: () => void;
  captions: boolean;
  onCaptions: () => void;
  onAudioOnly: () => void;
  label: string;
  startedAt: number | null;
  loop: boolean;
  sleepAt: number | null;
  onPrev: () => void;
  onNext: () => void;
  onStop: () => void;
  onLoop: () => void;
  onSleep: (min: number) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const btn = "press flex h-9 min-w-9 items-center justify-center rounded-lg border border-line px-2 hover:border-accent";
  return (
    <div role="region" aria-label="בקרת הקראה" className="no-print animate-pop fixed bottom-32 left-1/2 lg:bottom-20 z-40 flex -translate-x-1/2 flex-wrap items-center gap-1.5 rounded-lg border border-gold/60 bg-surface px-3 py-1.5 text-sm shadow-2xl lg:bottom-6" data-tts-bar>
      <span className="px-1 font-semibold" aria-live="polite">
        <Icon name="sound" /> {label}
      </span>
      <span className="tabular-nums text-xs text-muted" data-tts-elapsed>
        {startedAt ? fmt(now - startedAt) : "0:00"}
      </span>
      <button type="button" onClick={onPrev} className={btn} aria-label="הקטע הקודם">
        →
      </button>
      <button type="button" onClick={onStop} className={`${btn} bg-accent font-bold text-bg`} aria-label="עצירת ההקראה">
        ■
      </button>
      <button type="button" onClick={onNext} className={btn} aria-label="הקטע הבא">
        ←
      </button>
      <button type="button" onClick={onLoop} aria-pressed={loop} className={`${btn} ${loop ? "border-accent bg-accent-soft" : ""}`} aria-label="חזרה על הקטע בלולאה" title="חזרה על הקטע בלולאה">
        <Icon name="repeat" />
      </button>
      <button type="button" onClick={onSlow} className={btn} title="שוב, לאט — לקטע קשה" aria-label="הקראת הקטע שוב לאט" data-tts-slow>
        <Icon name="clock" />
      </button>
      <span className="flex items-center gap-0.5 text-xs" data-tts-rate>
        <button type="button" onClick={() => onRate(Math.max(0.5, +(rate - 0.1).toFixed(2)))} className={btn} aria-label="האטה">
          −
        </button>
        <span className="w-9 text-center tabular-nums" title="מהירות (נשמרת לספר הזה)">×{rate.toFixed(1)}</span>
        <button type="button" onClick={() => onRate(Math.min(2, +(rate + 0.1).toFixed(2)))} className={btn} aria-label="האצה">
          +
        </button>
      </span>
      <button type="button" onClick={onCaptions} aria-pressed={captions} className={`${btn} ${captions ? "border-accent bg-accent-soft" : ""}`} title="כתוביות גדולות" aria-label="כתוביות גדולות" data-tts-captions>
        <Icon name="chat" />
      </button>
      <button type="button" onClick={onAudioOnly} className={btn} title="שמע בלבד — מסך כהה" aria-label="מצב שמע בלבד" data-tts-audio-only>
        <Icon name="moon" />
      </button>
      <label className="flex items-center gap-1 text-xs">
        <span aria-hidden><Icon name="moon" /></span>
        <span className="sr-only">טיימר שינה</span>
        <select
          value={sleepAt ? String(Math.max(1, Math.round((sleepAt - now) / 60000))) : "0"}
          onChange={(e) => onSleep(Number(e.target.value))}
          className="rounded-lg border border-line bg-bg px-1 py-1"
          data-tts-sleep
        >
          <option value="0">בלי טיימר</option>
          {sleepAt && ![5, 15, 30, 60].includes(Math.max(1, Math.round((sleepAt - now) / 60000))) && <option value={String(Math.max(1, Math.round((sleepAt - now) / 60000)))}>עוד {Math.max(1, Math.round((sleepAt - now) / 60000))} דק׳</option>}
          <option value="5">5 דק׳</option>
          <option value="15">15 דק׳</option>
          <option value="30">30 דק׳</option>
          <option value="60">שעה</option>
        </select>
      </label>
    </div>
  );
}
