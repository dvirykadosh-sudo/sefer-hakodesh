import type { SdSeg } from "@/lib/siddur";

/** חלק אחד של תפילה (סידור או מחזור): כותרת, הוראות ונוסח */
export default function PrayerPart({ id, he, start, segs }: { id: string; he: string; start: number; segs: (SdSeg & { b: number; omer?: number })[] }) {
  return (
    <section id={id} data-part aria-labelledby={`h-${id}`}>
      <h2 id={`h-${id}`} className="sd-h" data-b={start}>{he}</h2>
      {segs.map((s) =>
        s.kind === "title" ? <h3 key={s.b} className="sd-h3" data-b={s.b}>{s.html}</h3> : <p key={s.b} data-b={s.b} data-k={s.kind} data-sm={s.small || undefined} data-cond={s.cond ?? undefined} data-omer={s.omer} dangerouslySetInnerHTML={{ __html: s.html }} />,
      )}
    </section>
  );
}
