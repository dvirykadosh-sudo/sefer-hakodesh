import Link from "next/link";
import type { SceneName } from "@/components/ui/PageScene";
import { hebNumeral } from "@/lib/story-labels";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";
import { hebrewDateParts } from "@/lib/lashon";
import { addDays, parseIso, todayIso } from "@/lib/halacha-days";
import { tehillimForHebrewDay } from "@/lib/tehillim-month";

/** [מפרק, עד פרק, ציור, פסוקי החתימה של הספר] */
const BOOKS: [string, number, number, SceneName, [number, number]][] = [["ראשון", 1, 41, "spring", [41, 14]], ["שני", 42, 72, "harp", [72, 18]], ["שלישי", 73, 89, "tekoa", [89, 53]], ["רביעי", 90, 106, "pasture", [106, 48]], ["חמישי", 107, 150, "sunrise-scroll", [150, 6]]];
/** תהילים בחמישה ספרים, עם שער לכל אחד והמזמורים של היום מסומנים */
export default function PsalmBooks() {
  const iso = todayIso(), h = hebrewDateParts(parseIso(iso)!), short = h?.day === 29 && hebrewDateParts(parseIso(addDays(iso, 1))!)?.day === 1, today = new Set(h ? tehillimForHebrewDay(h.day, short ? 29 : 30).map((u) => Number(u.split(".")[1])) : []);
  return (
    <section className="mt-12" aria-labelledby="pb-h" data-psalm-books>
      <h2 id="pb-h" className="font-serif text-4xl font-bold">חמישה ספרים</h2>
      <p className="mt-2 text-lg text-muted">תהילים נחלק לחמישה ספרים, וכל אחד נחתם בשבח לה׳.{h && ` המזמורים המסומנים הם של יום ${hebNumeral(h.day)} בחודש.`}</p>
      <div className="mt-6 space-y-10">{BOOKS.map(([n, a, b, scene, [c, v]]) => <details key={n} className="pb" open={[...today].some((x) => x >= a && x <= b)}>
        <summary>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/scenes/${scene}.webp`} alt="" loading="lazy" width={1600} height={900} /><span><b>ספר {n}</b><small>מזמורים {hebNumeral(a)} עד {hebNumeral(b)}</small></span></summary>
        <ol className="pb-g">{Array.from({ length: b - a + 1 }, (_, i) => a + i).map((p) => <li key={p}><Link href={`/study/Psalms.${p}`} data-today={today.has(p) || undefined} aria-label={`מזמור ${hebNumeral(p)}${today.has(p) ? ", של היום" : ""}`}>{hebNumeral(p)}</Link></li>)}</ol>
        <p className="text-source mt-4 text-xl">{plainText(localBook("Psalms")?.[c - 1]?.[v - 1] ?? "")} <span className="font-sans text-sm text-muted">{verseRef(`Psalms.${c}.${v}`)}</span></p>
      </details>)}</div>
    </section>
  );
}
