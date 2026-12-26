import { Fragment } from "react";
import type { SdSeg } from "@/lib/siddur";
import { STORIES, storyRef } from "@/lib/stories";
import { HavdalahIcon, KetoretTable, Menorah67 } from "./PrayerArt";
import { AmidaMode, CandleLight, FoldButton } from "./PrayerExtras";
import PrayerNames from "./PrayerNames";
import TanaDvei from "./TanaDvei";

const BRIEF = STORIES.map((s) => ({ id: s.id, t: s.t, ref: storyRef(s), tale: s.tale, hal: s.hal }));
/** המקום שבו אומרים "כל השונה הלכות בכל יום" */
const isTana = (h: string) => /תנא דביאליהו|תנא דבי אליהו/.test(h.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05c7\u200d]/g, "").replace(/\s+/g, " "));

const flat = (h: string) => h.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05bd\u05bf-\u05c7\u200d]/g, "").replace(/\s+/g, " ").trim();
const NAME = /(^|[^א-ת\u0591-\u05c7])(י[\u0591-\u05c7]*ה[\u0591-\u05c7]*ו[\u0591-\u05c7]*ה[\u0591-\u05c7]*)(?![א-ת\u0591-\u05c7])/g;
const named = (h: string) => h.replace(NAME, '$1<span class="sd-name">$2</span>');
const kindOf = (t: string) => (/^יתגדל ויתקדש/.test(t) ? "kaddish" : /^(יברכך יהוה וישמרך|יאר יהוה|ישא יהוה)/.test(t) ? "kohanim" : undefined);
const icon = (t: string) => (/בורא פרי הגפן/.test(t) ? "wine" : /בורא עצי.*בשמים/.test(t) ? "spice" : /בורא מאורי האש/.test(t) ? "fire" : /המבדיל בין קדש לחול/.test(t) ? "light" : null);

/** חלק אחד של תפילה (סידור או מחזור): כותרת, הוראות ונוסח */
export default function PrayerPart({ id, he, start, segs }: { id: string; he: string; start: number; segs: (SdSeg & { b: number; omer?: number })[] }) {
  return (
    <section id={id} data-part data-deed={/^kiddush$|^סדר קידוש|^קידוש/.test(id) || /^קידוש/.test(he) || undefined} aria-labelledby={`h-${id}`}>
      <h2 id={`h-${id}`} className="sd-h" data-b={start}>{he}</h2>
      {/^amidah?$|עמידה/.test(`${id}`) || /^עמידה/.test(he) ? <AmidaMode /> : null}
      {/הדלקת נרות שבת/.test(segs.slice(0, 2).map((s) => flat(s.html)).join(" ") + he) && <CandleLight />}
      {/^ברכת המזון/.test(he) && <FoldButton />}
      {segs.map((s) =>
        s.kind === "title" ? <h3 key={s.b} className="sd-h3" data-b={s.b}>{s.html}</h3> : (
          <Fragment key={s.b}>
            <p data-b={s.b} data-k={s.kind} data-sm={s.small || undefined} data-cond={s.cond ?? undefined} data-omer={s.omer} data-x={s.kind === "text" ? kindOf(flat(s.html)) : undefined} dangerouslySetInnerHTML={{ __html: s.kind === "text" ? named(s.html) : s.html }} />
            {/הבדלה/.test(he) && icon(flat(s.html)) && <span className="block text-center text-[1.6em]" aria-hidden><HavdalahIcon k={icon(flat(s.html))!} /></span>}
            {/אלהים יחננו ויברכנו/.test(flat(s.html)) && s.kind === "text" && <Menorah67 />}
            {/קלופה שלשה/.test(flat(s.html)) && <KetoretTable />}
            {isTana(s.html) && <TanaDvei stories={BRIEF} />}
            {s.kind === "text" && /^רפאנו יהוה ונרפא/.test(flat(s.html)) && <PrayerNames k="sick" />}
            {s.kind === "text" && /^שמע קולנו/.test(flat(s.html)) && <PrayerNames k="other" />}
          </Fragment>
        ),
      )}
    </section>
  );
}
