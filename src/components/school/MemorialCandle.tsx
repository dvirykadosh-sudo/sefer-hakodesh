"use client";

import { useEffect, useState } from "react";
import { createLocalStore } from "@/lib/local-store";

const store = createLocalStore<{ at: number; name: string }>("sefer:candle", { at: 0, name: "" }, (r) => { const x = r as { at?: unknown; name?: unknown }; return { at: typeof x?.at === "number" ? x.at : 0, name: typeof x?.name === "string" ? x.name.slice(0, 60) : "" }; });
const DAY = 86_400_000;
/** נר על המסך שדולק יממה מרגע ההדלקה, גם אחרי שסוגרים את הדף */
export default function MemorialCandle() {
  const s = store.use(), [now, setNow] = useState(0), [name, setName] = useState("");
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(t); }, [s.at]);
  const left = now ? s.at + DAY - now : 0, lit = left > 0 && left <= DAY + 60_000;
  return (
    <section className="mt-10 grid items-center gap-6 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-[10rem_1fr]" aria-labelledby="mc-h" data-candle={lit ? "lit" : "out"}>
      <div className="mc" data-lit={lit || undefined} style={{ ["--h" as string]: lit ? Math.max(0.2, left / DAY) : 1 }} aria-hidden><span className="mc-flame" /><span className="mc-wax" /><span className="mc-glass" /></div>
      <div><h2 id="mc-h" className="font-serif text-3xl font-bold">{lit ? (s.name ? `לעילוי נשמת ${s.name}` : "הנר דולק") : "נר לזכרם"}</h2>
        {lit ? <><p className="mt-2 text-lg" role="status">ידלק עוד {Math.max(1, Math.round(left / 3_600_000))} שעות. אפשר לסגור את הדף ולחזור.</p><button type="button" className="mt-2 min-h-11 text-accent underline underline-offset-4" onClick={() => store.set({ at: 0, name: "" })}>סיום</button></>
          : <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); store.set({ at: Date.now(), name: name.trim() }); }}><label className="text-lg">שם, אם רוצים<input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3" /></label><button className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-bold text-bg">הדלקה על המסך</button></form>}
        <p className="mt-3 text-muted">הנר שעל המסך הוא לזיכרון בלבד. לפי המנהג מדליקים בבית נר של ממש, ובשבת וביום טוב לא נוגעים במסך.</p></div>
    </section>
  );
}
