"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** לא מפריעים בתפילה, בשיעור ובתצוגה על מסך גדול */
const QUIET = /^\/(siddur|machzor|teach|display|embed|remembrance|admin)/;
/** אחרי זמן קריאה רצוף: הצעה שקטה לנוח. נמדד רק כשהדף פתוח ופעיל */
export default function BreakNudge({ minutes }: { minutes: number }) {
  const path = usePathname() ?? "/", quiet = QUIET.test(path), [show, setShow] = useState(false);
  useEffect(() => {
    if (quiet) return;
    let used = 0, last = Date.now();
    const on = () => { last = Date.now(); }, ev = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"];
    ev.forEach((e) => addEventListener(e, on, { passive: true }));
    const id = setInterval(() => { const idle = Date.now() - last; if (document.hidden || idle > 5 * 60_000) { used = 0; return; } if (idle < 2 * 60_000) used += 0.5; if (used >= minutes) { used = 0; setShow(true); } }, 30_000);
    return () => { ev.forEach((e) => removeEventListener(e, on)); clearInterval(id); };
  }, [minutes, quiet]);
  if (!show || quiet) return null;
  return (
    <div role="status" className="break-card no-print" data-break>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/scenes/olive-s.webp" alt="" width={800} height={450} />
      <div className="p-5"><p className="font-serif text-3xl font-bold">רגע לנוח</p><p className="mt-1 text-lg">קראתם {minutes} דקות. הרימו את העיניים, הביטו רחוק ושתו מים.</p><button type="button" onClick={() => setShow(false)} className="press mt-4 min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg">ממשיכים</button></div>
    </div>
  );
}
