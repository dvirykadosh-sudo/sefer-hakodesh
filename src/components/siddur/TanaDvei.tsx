"use client";

import Link from "next/link";
import { useState } from "react";
import { todayIso } from "@/lib/halacha-days";

type Brief = { id: string; t: string; ref: string; tale: string; hal: string };
type Halacha = { he: string; href: string; html: string[] };

/** "כל השונה הלכות בכל יום": ההלכה של היום ממש במקום שבו אומרים זאת. סגור עד שלוחצים, כדי לא להפריע בתפילה */
export default function TanaDvei({ stories }: { stories: Brief[] }) {
  const [at, setAt] = useState<number | null>(null);
  const [h, setH] = useState<Halacha | null | "wait" | "off">(null);
  const s = at === null ? null : stories[at];
  const open = async () => {
    if (at !== null) return;
    const iso = todayIso();
    setAt(Math.floor(Date.parse(`${iso}T12:00:00Z`) / 86_400_000) % stories.length);
    setH("wait");
    try {
      const r = await fetch(`/api/halacha-today?date=${iso}`);
      setH(r.ok ? ((await r.json()) as Halacha) : "off");
    } catch { setH("off"); }
  };
  const draw = () => setAt((a) => { const n = Math.floor(Math.random() * (stories.length - 1)); return n >= (a ?? 0) ? n + 1 : n; });
  return (
    <details className="td-box" onToggle={(e) => { if (e.currentTarget.open) void open(); }} data-tana>
      <summary>ללמוד הלכה אחת עכשיו</summary>
      {s && (
        <div>
          <section aria-live="polite" data-td-story={s.id}>
            <h3>{s.t}</h3>
            <p className="td-m">{s.ref}</p>
            <p>{s.tale}</p>
            <p><b>ההלכה שנלמדה מכאן:</b> {s.hal}</p>
            <div className="td-act"><Link href={`/stories/${s.id}`}>המקור בגמרא</Link><button type="button" onClick={draw}>הגרלת סיפור אחר</button></div>
          </section>
          <section aria-label="ההלכה היומית">
            <h3>ההלכה היומית</h3>
            {h === "wait" && <p className="td-m" role="status">טוען את ההלכה היומית</p>}
            {h === "off" && <p className="td-m">ההלכה היומית לא זמינה כרגע. הסיפור וההלכה שלמעלה שמורים בדף.</p>}
            {h && typeof h === "object" && <>{h.html.map((x, i) => <p key={i} dangerouslySetInnerHTML={{ __html: x }} />)}<p className="td-m"><Link href={h.href}>{h.he}</Link></p></>}
          </section>
        </div>
      )}
    </details>
  );
}
