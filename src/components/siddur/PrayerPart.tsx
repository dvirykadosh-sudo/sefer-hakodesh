import { Fragment } from "react";
import type { SdSeg } from "@/lib/siddur";
import { STORIES, storyRef } from "@/lib/stories";
import TanaDvei from "./TanaDvei";

const BRIEF = STORIES.map((s) => ({ id: s.id, t: s.t, ref: storyRef(s), tale: s.tale, hal: s.hal }));
/** המקום שבו אומרים "כל השונה הלכות בכל יום" */
const isTana = (h: string) => /תנא דביאליהו|תנא דבי אליהו/.test(h.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05c7\u200d]/g, "").replace(/\s+/g, " "));

/** חלק אחד של תפילה (סידור או מחזור): כותרת, הוראות ונוסח */
export default function PrayerPart({ id, he, start, segs }: { id: string; he: string; start: number; segs: (SdSeg & { b: number; omer?: number })[] }) {
  return (
    <section id={id} data-part aria-labelledby={`h-${id}`}>
      <h2 id={`h-${id}`} className="sd-h" data-b={start}>{he}</h2>
      {segs.map((s) =>
        s.kind === "title" ? <h3 key={s.b} className="sd-h3" data-b={s.b}>{s.html}</h3> : (
          <Fragment key={s.b}>
            <p data-b={s.b} data-k={s.kind} data-sm={s.small || undefined} data-cond={s.cond ?? undefined} data-omer={s.omer} dangerouslySetInnerHTML={{ __html: s.html }} />
            {isTana(s.html) && <TanaDvei stories={BRIEF} />}
          </Fragment>
        ),
      )}
    </section>
  );
}
